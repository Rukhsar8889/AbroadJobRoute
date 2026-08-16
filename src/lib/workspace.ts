import "server-only";

import Redis from "ioredis";
import { db } from "@/lib/db";
import { getConfiguredServices } from "@/lib/env";
import { logger } from "@/lib/logger";
import {
  DEFAULT_AGENT_SETTINGS,
  EMPTY_WORKSPACE_DRAFT,
  WORK_MODELS,
  type AgentSettings,
  type WorkModel,
  type WorkspaceServiceStatus,
  type WorkspaceSetupDraft,
  type WorkspaceState,
} from "@/lib/workspace-types";

const PROBE_TIMEOUT_MS = 2000;

function withTimeout<T>(promise: Promise<T>, timeoutMs = PROBE_TIMEOUT_MS) {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
    promise.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

async function probeDatabase(): Promise<WorkspaceServiceStatus> {
  if (getConfiguredServices().database !== "configured") return "not_configured";
  try {
    await withTimeout(db.$queryRaw`SELECT 1`);
    return "configured";
  } catch {
    logger.warn("workspace.database_probe_failed");
    return "not_configured";
  }
}

async function probeRedis(): Promise<WorkspaceServiceStatus> {
  const url = process.env.REDIS_URL;
  if (getConfiguredServices().redis !== "configured" || !url) return "not_configured";
  const client = new Redis(url, { lazyConnect: true, maxRetriesPerRequest: 1, retryStrategy: () => null });
  try {
    await withTimeout(client.connect());
    await withTimeout(client.ping());
    return "configured";
  } catch {
    logger.warn("workspace.redis_probe_failed");
    return "not_configured";
  } finally {
    client.disconnect();
  }
}

export async function getWorkspaceServices() {
  const [database, redis] = await Promise.all([probeDatabase(), probeRedis()]);
  return { database, redis, ollama: getConfiguredServices().ollama } satisfies Record<string, WorkspaceServiceStatus>;
}

function parseAgentSettings(value: unknown): AgentSettings {
  if (!value || typeof value !== "object") return DEFAULT_AGENT_SETTINGS;
  const record = value as Record<string, unknown>;
  return {
    autoGenerateCoverLetter: record.autoGenerateCoverLetter === true,
    extractRequirements: record.extractRequirements === true,
    highlightExperienceGaps: record.highlightExperienceGaps === true,
  };
}

function parseWorkModels(values: string[]): WorkModel[] {
  return WORK_MODELS.filter((model) => values.includes(model));
}

export async function getWorkspaceState(userId: string | null): Promise<WorkspaceState> {
  const services = await getWorkspaceServices();

  if (!userId) {
    return {
      status: "needs_configuration",
      signedIn: false,
      configuredAt: null,
      services,
      values: EMPTY_WORKSPACE_DRAFT,
      masterCvName: null,
    };
  }

  const [user, profile, masterCv] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { name: true, email: true } }),
    db.candidateProfile.findUnique({
      where: { userId },
      include: { preferences: true, skills: { orderBy: { name: "asc" }, select: { name: true } } },
    }),
    db.cV.findFirst({
      where: { userId, kind: "MASTER", deletedAt: null },
      orderBy: { createdAt: "desc" },
      select: { name: true },
    }),
  ]);

  const experienceMonths = profile?.totalExperienceMonths ?? null;
  const values: WorkspaceSetupDraft = {
    profile: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      currentRole: profile?.professionalTitle ?? "",
      skills: profile?.skills.map((skill) => skill.name) ?? [],
      experienceYears: experienceMonths === null ? "" : String(Math.round(experienceMonths / 12)),
    },
    preferences: {
      jobTitles: profile?.preferences?.targetRoles ?? [],
      countries: profile?.preferences?.targetCountries ?? [],
      workModel: parseWorkModels(profile?.preferences?.workModels ?? []),
      salaryMin: profile?.preferences?.minimumSalary ? String(profile.preferences.minimumSalary) : "",
      salaryMax: profile?.preferences?.maximumSalary ? String(profile.preferences.maximumSalary) : "",
      currency: profile?.preferences?.salaryCurrency ?? "",
    },
    agentSettings: profile?.agentSettings ? parseAgentSettings(profile.agentSettings) : DEFAULT_AGENT_SETTINGS,
    cv: null,
  };

  return {
    status: profile?.workspaceConfiguredAt ? "configured" : "needs_configuration",
    signedIn: true,
    configuredAt: profile?.workspaceConfiguredAt?.toISOString() ?? null,
    services,
    values,
    masterCvName: masterCv?.name ?? null,
  };
}

export type SaveWorkspaceSetupInput = {
  profile: { name: string; currentRole: string; skills: string[]; experienceYears: number | null };
  preferences: {
    jobTitles: string[];
    countries: string[];
    workModel: WorkModel[];
    salaryMin: number | null;
    salaryMax: number | null;
    currency: string | null;
  };
  agentSettings: AgentSettings;
  cv: { fileName: string; rawText: string } | null;
};

export async function saveWorkspaceSetup(userId: string, input: SaveWorkspaceSetupInput) {
  const configuredAt = new Date();

  await db.$transaction(async (transaction) => {
    if (input.profile.name) {
      await transaction.user.update({ where: { id: userId }, data: { name: input.profile.name } });
    }

    const profileData = {
      professionalTitle: input.profile.currentRole || null,
      totalExperienceMonths: input.profile.experienceYears === null ? null : Math.round(input.profile.experienceYears * 12),
      agentSettings: input.agentSettings,
      workspaceConfiguredAt: configuredAt,
    };

    const profile = await transaction.candidateProfile.upsert({
      where: { userId },
      update: profileData,
      create: { userId, ...profileData },
    });

    if (input.profile.skills.length) {
      await transaction.candidateSkill.createMany({
        data: input.profile.skills.map((name) => ({ profileId: profile.id, name })),
        skipDuplicates: true,
      });
    }

    const preferenceData = {
      targetRoles: input.preferences.jobTitles,
      targetCountries: input.preferences.countries,
      workModels: input.preferences.workModel,
      relocationPreference: input.preferences.workModel.includes("RELOCATION"),
      remotePreference: input.preferences.workModel.includes("REMOTE")
        ? "REMOTE"
        : input.preferences.workModel.includes("HYBRID")
          ? "HYBRID"
          : null,
      minimumSalary: input.preferences.salaryMin,
      maximumSalary: input.preferences.salaryMax,
      salaryCurrency: input.preferences.currency,
    };

    await transaction.candidatePreference.upsert({
      where: { profileId: profile.id },
      update: preferenceData,
      create: { profileId: profile.id, ...preferenceData },
    });

    if (input.cv) {
      await transaction.cV.create({
        data: {
          userId,
          name: input.cv.fileName,
          kind: "MASTER",
          sourceFormat: "TXT",
          rawText: input.cv.rawText,
        },
      });
    }

    await transaction.auditLog.create({
      data: {
        userId,
        action: "workspace.setup.completed",
        entity: "CandidateProfile",
        entityId: profile.id,
        metadata: {
          skills: input.profile.skills.length,
          targetCountries: input.preferences.countries.length,
          targetRoles: input.preferences.jobTitles.length,
          masterCvAttached: Boolean(input.cv),
        },
      },
    });
  });

  logger.info("workspace.setup.completed", { userId });
  return configuredAt;
}

import { getCurrentUser } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { getWorkspaceState, saveWorkspaceSetup } from "@/lib/workspace";
import { WORK_MODELS } from "@/lib/workspace-types";
import { z } from "zod";

export const dynamic = "force-dynamic";

const tagList = (max: number, maxLength: number) =>
  z
    .array(z.string().trim().min(1).max(maxLength))
    .max(max)
    .transform((values) => Array.from(new Set(values)));

const payloadSchema = z.object({
  profile: z.object({
    name: z.string().trim().min(2).max(100),
    currentRole: z.string().trim().max(160),
    skills: tagList(40, 60),
    experienceYears: z.number().min(0).max(60).nullable(),
  }),
  preferences: z.object({
    jobTitles: tagList(20, 120).refine((values) => values.length > 0, "Add at least one target job title."),
    countries: tagList(20, 3).refine((values) => values.length > 0, "Select at least one target country."),
    workModel: z.array(z.enum(WORK_MODELS)).transform((values) => Array.from(new Set(values))),
    salaryMin: z.number().int().min(0).max(100_000_000).nullable(),
    salaryMax: z.number().int().min(0).max(100_000_000).nullable(),
    currency: z.string().trim().length(3).nullable(),
  }),
  agentSettings: z.object({
    autoGenerateCoverLetter: z.boolean(),
    extractRequirements: z.boolean(),
    highlightExperienceGaps: z.boolean(),
  }),
  cv: z
    .object({ fileName: z.string().trim().min(1).max(200), rawText: z.string().trim().min(100).max(200_000) })
    .nullable()
    .optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  try {
    const state = await getWorkspaceState(user?.id ?? null);
    return Response.json(state, { headers: { "Cache-Control": "no-store" } });
  } catch {
    logger.error("workspace.state.unavailable");
    return Response.json({ error: "Workspace status is temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to activate your workspace." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Please review the setup details and try again." },
      { status: 400 },
    );
  }

  const { profile, preferences, agentSettings, cv } = parsed.data;
  if (preferences.salaryMin !== null && preferences.salaryMax !== null && preferences.salaryMax < preferences.salaryMin) {
    return Response.json({ error: "The maximum salary must be greater than the minimum salary." }, { status: 400 });
  }
  if ((preferences.salaryMin !== null || preferences.salaryMax !== null) && !preferences.currency) {
    return Response.json({ error: "Select a currency for the expected salary." }, { status: 400 });
  }

  try {
    await saveWorkspaceSetup(user.id, {
      profile,
      preferences: { ...preferences, currency: preferences.currency?.toUpperCase() ?? null },
      agentSettings,
      cv: cv ?? null,
    });
  } catch {
    logger.error("workspace.setup.failed", { userId: user.id });
    return Response.json(
      { error: "The database is temporarily unavailable. Your workspace was not activated." },
      { status: 503 },
    );
  }

  const state = await getWorkspaceState(user.id);
  return Response.json(state, { headers: { "Cache-Control": "no-store" } });
}

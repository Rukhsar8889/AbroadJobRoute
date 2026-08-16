import "server-only";

import { ApplicationStatus } from "@/generated/prisma/enums";
import { db } from "@/lib/db";

const ALLOWED_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  DISCOVERED: ["VERIFIED", "MATCHED", "BLOCKED", "WITHDRAWN", "EXPIRED"],
  VERIFIED: ["MATCHED", "SHORTLISTED", "BLOCKED", "WITHDRAWN", "EXPIRED"],
  MATCHED: ["SHORTLISTED", "CV_READY", "BLOCKED", "WITHDRAWN", "EXPIRED"],
  SHORTLISTED: ["CV_READY", "APPLICATION_READY", "WITHDRAWN", "EXPIRED", "BLOCKED"],
  CV_READY: ["APPLICATION_READY", "APPLIED", "WITHDRAWN", "BLOCKED"],
  APPLICATION_READY: ["APPLIED", "WITHDRAWN", "BLOCKED"],
  APPLIED: ["SCREENING", "ASSESSMENT", "INTERVIEW", "REJECTED", "WITHDRAWN", "EXPIRED"],
  SCREENING: ["ASSESSMENT", "INTERVIEW", "REJECTED", "WITHDRAWN"],
  ASSESSMENT: ["INTERVIEW", "REJECTED", "WITHDRAWN"],
  INTERVIEW: ["OFFER", "REJECTED", "WITHDRAWN"],
  OFFER: ["HIRED", "REJECTED", "WITHDRAWN"],
  HIRED: [],
  REJECTED: [],
  WITHDRAWN: [],
  EXPIRED: [],
  BLOCKED: ["VERIFIED", "MATCHED", "WITHDRAWN"],
};

export function canTransition(from: ApplicationStatus, to: ApplicationStatus) {
  return from === to || ALLOWED_TRANSITIONS[from].includes(to);
}

export async function ensureApplication(userId: string, jobId: string, initialStatus: ApplicationStatus = ApplicationStatus.DISCOVERED) {
  const existing = await db.application.findUnique({ where: { userId_jobId: { userId, jobId } } });
  if (existing) return existing;
  const application = await db.application.create({ data: { userId, jobId, status: initialStatus } });
  await db.applicationEvent.create({ data: { applicationId: application.id, status: initialStatus, type: "created", details: { source: "tracker" } } });
  return application;
}

export async function transitionApplication(input: {
  userId: string;
  applicationId: string;
  status: ApplicationStatus;
  type?: string;
  details?: Record<string, unknown>;
  notes?: string;
  cvVersionId?: string;
  coverLetter?: string;
}) {
  const application = await db.application.findFirst({ where: { id: input.applicationId, userId: input.userId } });
  if (!application) return { error: "Application not found." as const };
  if (!canTransition(application.status, input.status)) {
    return { error: `Cannot move an application from ${application.status} to ${input.status}.` as const };
  }
  const updated = await db.application.update({
    where: { id: application.id },
    data: {
      status: input.status,
      notes: input.notes ?? application.notes,
      cvVersionId: input.cvVersionId ?? application.cvVersionId,
      coverLetter: input.coverLetter ?? application.coverLetter,
      appliedAt: input.status === ApplicationStatus.APPLIED ? (application.appliedAt ?? new Date()) : application.appliedAt,
    },
  });
  await db.applicationEvent.create({
    data: {
      applicationId: application.id,
      previousStatus: application.status,
      status: input.status,
      type: input.type ?? "status_change",
      details: (input.details ?? {}) as object,
    },
  });
  return { application: updated };
}

export async function countApplicationsToday(userId: string) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  return db.application.count({ where: { userId, appliedAt: { gte: startOfDay } } });
}

export async function listApplications(userId: string) {
  return db.application.findMany({
    where: { userId },
    orderBy: { lastUpdatedAt: "desc" },
    include: {
      job: { select: { id: true, title: true, companyName: true, location: true, countryCode: true, applicationUrl: true } },
      events: { orderBy: { occurredAt: "desc" }, take: 5 },
    },
    take: 200,
  });
}

import "server-only";

import { ApplicationStatus, AuthenticityStatus, BulkApplyItemStatus, BulkApplyRunStatus, NotificationType } from "@/generated/prisma/enums";
import { prepareApplicationInBrowser } from "@/lib/applications/browser-apply";
import { canTransition, countApplicationsToday, ensureApplication, transitionApplication } from "@/lib/applications/tracker";
import { buildCoverLetter } from "@/lib/cv/cover-letter";
import { generateCountryCv, resolveFormatId } from "@/lib/cv/service";
import { documentPath } from "@/lib/cv/storage";
import { db } from "@/lib/db";
import { loadCandidateDossier } from "@/lib/match/candidate";
import { logger } from "@/lib/logger";

export const BULK_APPLY_MINIMUM_SCORE = 75;

/** Applications must walk the tracker state machine one legal step at a time. */
async function advanceTo(userId: string, applicationId: string, currentStatus: ApplicationStatus, target: ApplicationStatus, context: Record<string, unknown>, extra: { cvVersionId?: string; coverLetter?: string } = {}) {
  const path: ApplicationStatus[] = [ApplicationStatus.MATCHED, ApplicationStatus.CV_READY, ApplicationStatus.APPLICATION_READY, ApplicationStatus.APPLIED];
  let status = currentStatus;
  for (const step of path) {
    if (path.indexOf(step) > path.indexOf(target)) break;
    if (status === step || !canTransition(status, step)) continue;
    const result = await transitionApplication({ userId, applicationId, status: step, type: "bulk_apply.transition", details: context, ...extra });
    if ("error" in result) break;
    status = step;
  }
  return status;
}

export type StartBulkApplyInput = { userId: string; jobIds: string[]; minimumScore?: number };

export async function startBulkApply(input: StartBulkApplyInput) {
  const minimumScore = input.minimumScore ?? BULK_APPLY_MINIMUM_SCORE;
  const dossier = await loadCandidateDossier(input.userId);
  if (!dossier) return { error: "Complete your candidate profile before using bulk apply." as const };
  if (input.jobIds.length === 0) return { error: "Select at least one job." as const };

  const matches = await db.jobMatch.findMany({
    where: { userId: input.userId, jobId: { in: input.jobIds } },
    include: { job: { select: { id: true, countryCode: true } } },
  });
  if (matches.length === 0) return { error: "The selected jobs have no calculated match score yet." as const };

  const dailyLimit = dossier.preferences.maximumApplicationsPerDay;
  const run = await db.bulkApplyRun.create({
    data: {
      userId: input.userId,
      minimumMatchScore: minimumScore,
      requestedCount: matches.length,
      dailyLimit,
      status: BulkApplyRunStatus.QUEUED,
      items: {
        create: matches.map((match) => ({
          jobId: match.jobId,
          matchScore: match.overallScore,
          countryCode: match.job.countryCode,
        })),
      },
    },
    include: { items: true },
  });

  void processBulkApplyRun(run.id).catch((error: unknown) => {
    logger.error("bulk_apply.run_failed", { runId: run.id, message: error instanceof Error ? error.message : "unknown" });
    return db.bulkApplyRun.update({
      where: { id: run.id },
      data: { status: BulkApplyRunStatus.FAILED, error: error instanceof Error ? error.message : "Unknown error", completedAt: new Date() },
    });
  });

  return { run };
}

export async function processBulkApplyRun(runId: string) {
  const run = await db.bulkApplyRun.findUniqueOrThrow({ where: { id: runId }, include: { items: { include: { job: { include: { authenticity: true, sponsorship: true } } } } } });
  const dossier = await loadCandidateDossier(run.userId);
  if (!dossier) throw new Error("Candidate profile not found.");

  await db.bulkApplyRun.update({ where: { id: runId }, data: { status: BulkApplyRunStatus.RUNNING, startedAt: new Date() } });

  let submitted = 0;
  let skipped = 0;
  let failed = 0;
  let processed = 0;
  let appliedToday = await countApplicationsToday(run.userId);

  for (const item of run.items) {
    processed += 1;
    const finish = async (status: BulkApplyItemStatus, detail: string, extra: { applicationId?: string; cvVersionId?: string } = {}) => {
      await db.bulkApplyItem.update({ where: { id: item.id }, data: { status, detail, processedAt: new Date(), ...extra } });
      await db.bulkApplyRun.update({
        where: { id: runId },
        data: { processedCount: processed, submittedCount: submitted, skippedCount: skipped, failedCount: failed },
      });
    };

    try {
      await db.bulkApplyItem.update({ where: { id: item.id }, data: { status: BulkApplyItemStatus.PREPARING } });

      if ((item.matchScore ?? 0) < run.minimumMatchScore) {
        skipped += 1;
        await finish(BulkApplyItemStatus.SKIPPED_LOW_MATCH, `Match score ${item.matchScore ?? 0}% is below the ${run.minimumMatchScore}% threshold.`);
        continue;
      }

      if (item.job.authenticity?.status === AuthenticityStatus.HIGH_RISK || (item.job.authenticity?.riskFlags.length ?? 0) > 0) {
        skipped += 1;
        await finish(
          BulkApplyItemStatus.SKIPPED_HIGH_RISK,
          `Excluded from automatic submission: authenticity ${item.job.authenticity?.status ?? "UNKNOWN"}${item.job.authenticity?.riskFlags.length ? ` (${item.job.authenticity.riskFlags.join(", ")})` : ""}. Review this job manually.`,
        );
        continue;
      }

      if (appliedToday >= run.dailyLimit) {
        skipped += 1;
        await finish(BulkApplyItemStatus.SKIPPED_DAILY_LIMIT, `Daily application limit of ${run.dailyLimit} reached. This job stays queued for tomorrow.`);
        continue;
      }

      const existing = await db.application.findUnique({ where: { userId_jobId: { userId: run.userId, jobId: item.jobId } } });
      if (existing && existing.appliedAt) {
        skipped += 1;
        await finish(BulkApplyItemStatus.SKIPPED_DUPLICATE, `You already applied to this job on ${existing.appliedAt.toISOString().slice(0, 10)}.`, { applicationId: existing.id });
        continue;
      }

      const formatId = resolveFormatId({ countryCode: item.job.countryCode });
      const generated = await generateCountryCv({ userId: run.userId, formatId, fileFormat: "PDF", jobId: item.jobId, targetRole: item.job.title });
      if ("error" in generated) {
        failed += 1;
        await finish(BulkApplyItemStatus.FAILED, generated.error);
        continue;
      }

      const coverLetter = buildCoverLetter({
        dossier,
        job: { title: item.job.title, companyName: item.job.companyName, countryCode: item.job.countryCode, location: item.job.location },
        formatId,
      });

      const application = existing ?? (await ensureApplication(run.userId, item.jobId, ApplicationStatus.MATCHED));
      const status = await advanceTo(
        run.userId,
        application.id,
        application.status,
        ApplicationStatus.APPLICATION_READY,
        { runId, formatId, cvVersionId: generated.cvVersionId, atsScore: generated.atsScore },
        { cvVersionId: generated.cvVersionId, coverLetter },
      );

      const applicationUrl = item.job.applicationUrl ?? item.job.canonicalUrl;
      if (!applicationUrl) {
        await finish(BulkApplyItemStatus.MANUAL_ACTION_REQUIRED, "No employer application URL is stored for this job; the tailored package is ready for manual sending.", {
          applicationId: application.id,
          cvVersionId: generated.cvVersionId,
        });
        continue;
      }

      const outcome = await prepareApplicationInBrowser(
        {
          applicationUrl,
          candidate: { name: dossier.name, email: dossier.email, phone: dossier.phone, location: dossier.location },
          cv: { fileName: generated.fileName, filePath: documentPath(generated.fileKey) },
          coverLetter,
        },
        { autoSubmitApproved: !dossier.preferences.approvalRequired },
      );

      if (outcome.result === "submitted") {
        submitted += 1;
        appliedToday += 1;
        await advanceTo(run.userId, application.id, status, ApplicationStatus.APPLIED, { runId, detail: outcome.detail });
        await finish(BulkApplyItemStatus.SUBMITTED, outcome.detail, { applicationId: application.id, cvVersionId: generated.cvVersionId });
      } else if (outcome.result === "failed") {
        failed += 1;
        await finish(BulkApplyItemStatus.FAILED, outcome.detail, { applicationId: application.id, cvVersionId: generated.cvVersionId });
      } else {
        await finish(BulkApplyItemStatus.MANUAL_ACTION_REQUIRED, outcome.detail, { applicationId: application.id, cvVersionId: generated.cvVersionId });
      }
    } catch (error) {
      failed += 1;
      await db.bulkApplyItem.update({
        where: { id: item.id },
        data: { status: BulkApplyItemStatus.FAILED, detail: error instanceof Error ? error.message : "Unknown error", processedAt: new Date() },
      });
    }
  }

  await db.bulkApplyRun.update({
    where: { id: runId },
    data: {
      status: failed > 0 ? BulkApplyRunStatus.COMPLETED_WITH_ERRORS : BulkApplyRunStatus.COMPLETED,
      processedCount: processed,
      submittedCount: submitted,
      skippedCount: skipped,
      failedCount: failed,
      completedAt: new Date(),
    },
  });

  await db.notification.create({
    data: {
      userId: run.userId,
      type: NotificationType.APPLICATION,
      title: "Bulk apply finished",
      body: `${processed} job(s) processed · ${submitted} submitted · ${skipped} skipped · ${failed} failed.`,
      metadata: { runId },
    },
  });

  logger.info("bulk_apply.completed", { runId, processed, submitted, skipped, failed });
}

export async function getBulkApplyRun(userId: string, runId: string) {
  return db.bulkApplyRun.findFirst({
    where: { id: runId, userId },
    include: { items: { include: { job: { select: { title: true, companyName: true, applicationUrl: true } } }, orderBy: { createdAt: "asc" } } },
  });
}

export async function listBulkApplyRuns(userId: string) {
  return db.bulkApplyRun.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 10, include: { items: true } });
}

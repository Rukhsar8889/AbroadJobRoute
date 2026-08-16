import { problem, requireUser } from "@/lib/api";
import { getBulkApplyRun } from "@/lib/applications/bulk-apply";

export async function GET(_request: Request, context: { params: Promise<{ runId: string }> }) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { runId } = await context.params;
  const run = await getBulkApplyRun(auth.user.id, runId);
  if (!run) return problem("Bulk apply run not found.", 404);
  return Response.json({
    run: {
      id: run.id,
      status: run.status,
      requestedCount: run.requestedCount,
      processedCount: run.processedCount,
      submittedCount: run.submittedCount,
      skippedCount: run.skippedCount,
      failedCount: run.failedCount,
      dailyLimit: run.dailyLimit,
      minimumMatchScore: run.minimumMatchScore,
      startedAt: run.startedAt,
      completedAt: run.completedAt,
      items: run.items.map((item) => ({
        id: item.id,
        jobId: item.jobId,
        title: item.job.title,
        company: item.job.companyName,
        applicationUrl: item.job.applicationUrl,
        status: item.status,
        matchScore: item.matchScore,
        detail: item.detail,
        processedAt: item.processedAt,
      })),
    },
  });
}

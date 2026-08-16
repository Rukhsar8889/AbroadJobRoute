import { z } from "zod";

import { problem, readJson, requireUser } from "@/lib/api";
import { BULK_APPLY_MINIMUM_SCORE, listBulkApplyRuns, startBulkApply } from "@/lib/applications/bulk-apply";

const schema = z.object({
  jobIds: z.array(z.string().trim().min(1)).min(1).max(50),
  minimumScore: z.number().int().min(BULK_APPLY_MINIMUM_SCORE).max(100).optional(),
});

export async function GET() {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  return Response.json({ runs: await listBulkApplyRuns(auth.user.id) });
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const json = await readJson(request);
  if ("response" in json) return json.response;
  const parsed = schema.safeParse(json.body);
  if (!parsed.success) return problem(`Select between 1 and 50 jobs with a match score of at least ${BULK_APPLY_MINIMUM_SCORE}%.`, 400);

  const started = await startBulkApply({ userId: auth.user.id, jobIds: parsed.data.jobIds, minimumScore: parsed.data.minimumScore });
  if ("error" in started && started.error) return problem(started.error, 400);
  if (!("run" in started) || !started.run) return problem("Bulk apply could not be started.", 500);
  return Response.json({ runId: started.run.id, queued: started.run.items.length }, { status: 202 });
}

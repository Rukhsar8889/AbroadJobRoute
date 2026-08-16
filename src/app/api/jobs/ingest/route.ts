import { z } from "zod";

import { problem, readJson, requireUser } from "@/lib/api";
import { ingestJobPosting, recalculateMatchesForUser } from "@/lib/jobs/service";
import { db } from "@/lib/db";

const schema = z.object({
  text: z.string().trim().min(80, "Paste the full job description."),
  url: z.string().url().optional(),
  title: z.string().trim().max(200).optional(),
  company: z.string().trim().max(200).optional(),
});

export async function POST(request: Request) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const json = await readJson(request);
  if ("response" in json) return json.response;
  const parsed = schema.safeParse(json.body);
  if (!parsed.success) return problem(parsed.error.issues[0]?.message ?? "Invalid job posting.", 400);

  const job = await ingestJobPosting({
    text: parsed.data.text,
    url: parsed.data.url,
    titleHint: parsed.data.title,
    companyHint: parsed.data.company,
  });
  await recalculateMatchesForUser(auth.user.id, [job.id]);
  const match = await db.jobMatch.findUnique({ where: { userId_jobId: { userId: auth.user.id, jobId: job.id } } });

  return Response.json({
    jobId: job.id,
    title: job.title,
    company: job.companyName,
    countryCode: job.countryCode,
    authenticity: job.authenticity && { status: job.authenticity.status, score: job.authenticity.score, riskFlags: job.authenticity.riskFlags },
    sponsorship: job.sponsorship && { status: job.sponsorship.status, confidence: job.sponsorship.confidence },
    match: match && { overallScore: match.overallScore, strengths: match.strengths, gaps: match.gaps },
  });
}

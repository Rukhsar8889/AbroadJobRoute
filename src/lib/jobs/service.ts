import "server-only";

import { db } from "@/lib/db";
import { scoreAuthenticity } from "@/lib/jobs/authenticity";
import { parseJobPosting, type ParsedJob } from "@/lib/jobs/parser";
import { detectSponsorship } from "@/lib/jobs/sponsorship";
import { loadCandidateDossier, toCandidateSnapshot } from "@/lib/match/candidate";
import { calculateMatch } from "@/lib/match/engine";
import { logger } from "@/lib/logger";

export type IngestInput = { text: string; url?: string; titleHint?: string; companyHint?: string; sourceId?: string };

export async function ingestJobPosting(input: IngestInput) {
  const parsed = parseJobPosting(input);
  const existing = await db.job.findFirst({ where: { contentHash: parsed.contentHash } });
  const job = existing
    ? await db.job.update({ where: { id: existing.id }, data: { lastSeenAt: new Date(), sourceCheckedAt: new Date() } })
    : await db.job.create({
        data: {
          sourceId: input.sourceId,
          canonicalUrl: parsed.canonicalUrl,
          applicationUrl: parsed.applicationUrl,
          title: parsed.title,
          normalizedTitle: parsed.normalizedTitle,
          companyName: parsed.companyName,
          countryCode: parsed.countryCode,
          city: parsed.city,
          location: parsed.location,
          remoteType: parsed.remoteType,
          employmentType: parsed.employmentType,
          seniority: parsed.seniority,
          salaryMin: parsed.salaryMin,
          salaryMax: parsed.salaryMax,
          salaryCurrency: parsed.salaryCurrency,
          description: parsed.description,
          responsibilities: parsed.responsibilities,
          skills: parsed.skills,
          contentHash: parsed.contentHash,
        },
      });

  await analyzeJob(job.id, parsed);
  logger.info("job.ingested", { jobId: job.id, reused: Boolean(existing) });
  return db.job.findUniqueOrThrow({ where: { id: job.id }, include: { requirement: true, authenticity: true, sponsorship: true, evidence: true } });
}

export async function analyzeJob(jobId: string, parsedInput?: ParsedJob) {
  const job = await db.job.findUniqueOrThrow({ where: { id: jobId } });
  const parsed = parsedInput ?? parseJobPosting({ text: job.description, url: job.canonicalUrl ?? undefined, titleHint: job.title, companyHint: job.companyName });
  const authenticity = scoreAuthenticity({
    description: job.description,
    companyName: job.companyName,
    canonicalUrl: job.canonicalUrl,
    applicationUrl: job.applicationUrl,
    salaryMin: job.salaryMin,
    postedAt: job.postedAt,
  });
  const sponsorship = detectSponsorship({ description: job.description, countryCode: job.countryCode });

  await db.$transaction([
    db.jobRequirement.upsert({
      where: { jobId },
      update: { ...parsed.requirements },
      create: { jobId, ...parsed.requirements },
    }),
    db.jobAuthenticityScore.upsert({
      where: { jobId },
      update: { status: authenticity.status, score: authenticity.score, confidence: authenticity.confidence, evidence: authenticity.evidence, riskFlags: authenticity.riskFlags, checkedAt: new Date() },
      create: { jobId, status: authenticity.status, score: authenticity.score, confidence: authenticity.confidence, evidence: authenticity.evidence, riskFlags: authenticity.riskFlags },
    }),
    db.sponsorshipEvidence.upsert({
      where: { jobId },
      update: { status: sponsorship.status, confidence: sponsorship.confidence, evidence: { items: sponsorship.evidence, workAuthorizationNotes: sponsorship.workAuthorizationNotes }, checkedAt: new Date() },
      create: { jobId, status: sponsorship.status, confidence: sponsorship.confidence, evidence: { items: sponsorship.evidence, workAuthorizationNotes: sponsorship.workAuthorizationNotes } },
    }),
    db.jobEvidence.deleteMany({ where: { jobId } }),
    db.jobEvidence.createMany({
      data: [
        ...authenticity.evidence.map((item) => ({ jobId, category: `authenticity:${item.category}`, claim: item.claim, excerpt: item.excerpt, sourceUrl: job.canonicalUrl, confidence: authenticity.confidence })),
        ...sponsorship.evidence.map((item) => ({ jobId, category: `sponsorship:${item.direction}`, claim: item.claim, excerpt: item.excerpt, sourceUrl: job.canonicalUrl, confidence: sponsorship.confidence })),
      ],
    }),
  ]);

  return { authenticity, sponsorship, requirements: parsed.requirements };
}

export async function recalculateMatchesForUser(userId: string, jobIds?: string[]) {
  const dossier = await loadCandidateDossier(userId);
  if (!dossier) return { calculated: 0 };
  const snapshot = toCandidateSnapshot(dossier);
  const jobs = await db.job.findMany({
    where: { status: "ACTIVE", ...(jobIds ? { id: { in: jobIds } } : {}) },
    include: { requirement: true, sponsorship: true },
    take: 500,
  });

  for (const job of jobs) {
    const result = calculateMatch(snapshot, job);
    await db.jobMatch.upsert({
      where: { userId_jobId: { userId, jobId: job.id } },
      update: { ...result, calculatedAt: new Date() },
      create: { userId, jobId: job.id, ...result },
    });
  }

  logger.info("matches.recalculated", { userId, count: jobs.length });
  return { calculated: jobs.length };
}

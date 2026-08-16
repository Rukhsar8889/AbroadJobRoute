import "server-only";

import { db } from "@/lib/db";

export type FeedJob = {
  jobId: string;
  title: string;
  companyName: string;
  location: string | null;
  countryCode: string | null;
  remoteType: string;
  salary: string | null;
  applicationUrl: string | null;
  canonicalUrl: string | null;
  postedAt: string | null;
  matchScore: number;
  matchStrengths: string[];
  matchGaps: string[];
  authenticityScore: number | null;
  authenticityStatus: string | null;
  riskFlags: string[];
  sponsorshipStatus: string | null;
  sponsorshipConfidence: number | null;
  sponsorshipEvidence: string[];
  applicationStatus: string | null;
};

function formatSalary(min: number | null, max: number | null, currency: string | null) {
  if (!min && !max) return null;
  const parts = [min, max].filter((value): value is number => typeof value === "number").map((value) => value.toLocaleString("en-GB"));
  return `${currency ? `${currency} ` : ""}${parts.join(" – ")}`;
}

export async function getMatchedJobFeed(userId: string, options: { minimumScore?: number; limit?: number } = {}): Promise<FeedJob[]> {
  const matches = await db.jobMatch.findMany({
    where: { userId, overallScore: { gte: options.minimumScore ?? 0 } },
    orderBy: { overallScore: "desc" },
    take: options.limit ?? 100,
    include: {
      job: {
        include: { authenticity: true, sponsorship: true, applications: { where: { userId }, select: { status: true } } },
      },
    },
  });

  return matches.map((match) => {
    const sponsorshipEvidence = match.job.sponsorship?.evidence as { items?: Array<{ claim: string; direction: string }> } | null;
    return {
      jobId: match.jobId,
      title: match.job.title,
      companyName: match.job.companyName,
      location: match.job.location,
      countryCode: match.job.countryCode,
      remoteType: match.job.remoteType,
      salary: formatSalary(match.job.salaryMin, match.job.salaryMax, match.job.salaryCurrency),
      applicationUrl: match.job.applicationUrl,
      canonicalUrl: match.job.canonicalUrl,
      postedAt: match.job.postedAt?.toISOString() ?? null,
      matchScore: match.overallScore,
      matchStrengths: match.strengths,
      matchGaps: match.gaps,
      authenticityScore: match.job.authenticity?.score ?? null,
      authenticityStatus: match.job.authenticity?.status ?? null,
      riskFlags: match.job.authenticity?.riskFlags ?? [],
      sponsorshipStatus: match.job.sponsorship?.status ?? null,
      sponsorshipConfidence: match.job.sponsorship?.confidence ?? null,
      sponsorshipEvidence: (sponsorshipEvidence?.items ?? []).filter((item) => item.direction === "supports").map((item) => item.claim),
      applicationStatus: match.job.applications[0]?.status ?? null,
    };
  });
}

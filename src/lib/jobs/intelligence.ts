import "server-only";

import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { calculateAtsMatch, type CandidateAtsProfile } from "@/lib/jobs/ats";
import { DEMO_JOB_POSTS } from "@/lib/jobs/demo-jobs";
import type {
  EmploymentType,
  JobIntelligenceFilters,
  JobIntelligenceResponse,
  JobPost,
  PlatformName,
  WorkType,
} from "@/lib/jobs/types";

const REMOTE_TYPES = ["REMOTE", "REMOTE_WITH_COUNTRY_RESTRICTIONS"] as const;
const SPONSORED_STATUSES = ["EXPLICITLY_SUPPORTED", "STRONG_EVIDENCE"] as const;
/** Upper bound on rows scored in memory when an ATS threshold is applied. */
const ATS_FILTER_SCAN_LIMIT = 500;

const jobInclude = {
  source: { select: { name: true, type: true, baseUrl: true } },
  company: { select: { name: true, website: true } },
  requirement: { select: { requiredSkills: true } },
  sponsorship: { select: { status: true } },
} satisfies Prisma.JobInclude;

type JobRow = Prisma.JobGetPayload<{ include: typeof jobInclude }>;

function resolvePlatform(row: JobRow): PlatformName {
  const name = (row.source?.name ?? "").toLowerCase();
  const host = (row.source?.baseUrl ?? row.canonicalUrl ?? "").toLowerCase();
  const haystack = `${name} ${host}`;
  if (haystack.includes("linkedin")) return "LinkedIn";
  if (haystack.includes("naukrigulf")) return "Naukrigulf";
  if (haystack.includes("indeed")) return "Indeed";
  if (haystack.includes("glassdoor")) return "Glassdoor";
  if (haystack.includes("bayt")) return "Bayt";
  if (row.source?.type === "CAREER_PAGE") return "Company Career Page";
  return "Other";
}

function resolveWorkType(remoteType: JobRow["remoteType"]): WorkType {
  if (remoteType === "REMOTE" || remoteType === "REMOTE_WITH_COUNTRY_RESTRICTIONS") return "Remote";
  if (remoteType === "HYBRID") return "Hybrid";
  if (remoteType === "ONSITE") return "Onsite";
  return "Unspecified";
}

function resolveEmploymentType(value: string | null): EmploymentType {
  const normalized = (value ?? "").toLowerCase().replace(/[\s_]+/g, "-");
  if (normalized.includes("part")) return "Part-time";
  if (normalized.includes("contract") || normalized.includes("freelance")) return "Contract";
  if (normalized.includes("intern")) return "Internship";
  if (normalized.includes("full")) return "Full-time";
  return "Unspecified";
}

function resolveLogoUrl(website: string | null): string | null {
  if (!website) return null;
  try {
    return new URL("/favicon.ico", website).toString();
  } catch {
    return null;
  }
}

function isHiring(row: JobRow): boolean {
  if (row.status !== "ACTIVE") return false;
  return !row.expiresAt || row.expiresAt.getTime() > Date.now();
}

function toJobPost(row: JobRow, profile: CandidateAtsProfile | null): JobPost {
  const requiredSkills = row.requirement?.requiredSkills.length ? row.requirement.requiredSkills : row.skills;
  const workType = resolveWorkType(row.remoteType);
  const sponsorshipAvailable = SPONSORED_STATUSES.includes(
    (row.sponsorship?.status ?? "NOT_MENTIONED") as (typeof SPONSORED_STATUSES)[number],
  );
  const country = row.countryCode ?? null;
  const { score, breakdown } = calculateAtsMatch(
    { requiredSkills, designation: row.title, description: row.description, workType, sponsorshipAvailable, country },
    profile,
  );

  return {
    id: row.id,
    designation: row.title,
    required_skills: requiredSkills,
    platform_name: resolvePlatform(row),
    company_name: row.company?.name ?? row.companyName,
    company_logo_url: resolveLogoUrl(row.company?.website ?? null),
    date_posted: row.postedAt?.toISOString() ?? null,
    company_job_page_url: row.applicationUrl ?? row.company?.website ?? null,
    platform_job_url: row.canonicalUrl ?? null,
    work_type: workType,
    employment_type: resolveEmploymentType(row.employmentType),
    sponsorship_available: sponsorshipAvailable,
    location: { country, city: row.city ?? null },
    is_currently_hiring: isHiring(row),
    ats_match_score: score,
    ats_breakdown: breakdown,
  };
}

export async function getCandidateAtsProfile(userId: string): Promise<CandidateAtsProfile | null> {
  const profile = await db.candidateProfile.findUnique({
    where: { userId },
    include: { skills: { select: { name: true } }, preferences: true },
  });
  if (!profile) return null;
  return {
    skills: profile.skills.map((skill) => skill.name),
    professionalTitle: profile.professionalTitle,
    targetRoles: profile.preferences?.targetRoles ?? [],
    targetCountries: profile.preferences?.targetCountries ?? [],
    remotePreference: profile.preferences?.remotePreference ?? null,
    sponsorshipRequired: profile.preferences?.sponsorshipRequired ?? false,
  };
}

function buildWhere(filters: JobIntelligenceFilters): Prisma.JobWhereInput {
  const where: Prisma.JobWhereInput = {};
  const and: Prisma.JobWhereInput[] = [];

  if (filters.country) {
    and.push({
      OR: [
        { countryCode: { equals: filters.country, mode: "insensitive" } },
        { location: { contains: filters.country, mode: "insensitive" } },
      ],
    });
  }
  if (filters.is_remote !== undefined) {
    and.push(
      filters.is_remote
        ? { remoteType: { in: [...REMOTE_TYPES] } }
        : { remoteType: { notIn: [...REMOTE_TYPES] } },
    );
  }
  if (filters.sponsorship !== undefined) {
    and.push(
      filters.sponsorship
        ? { sponsorship: { status: { in: [...SPONSORED_STATUSES] } } }
        : { OR: [{ sponsorship: null }, { sponsorship: { status: { notIn: [...SPONSORED_STATUSES] } } }] },
    );
  }
  if (filters.platform) {
    and.push(
      filters.platform === "Company Career Page"
        ? { source: { type: "CAREER_PAGE" } }
        : {
            OR: [
              { source: { name: { contains: filters.platform, mode: "insensitive" } } },
              { source: { baseUrl: { contains: filters.platform, mode: "insensitive" } } },
            ],
          },
    );
  }

  if (and.length > 0) where.AND = and;
  return where;
}

function paginate(jobs: JobPost[], page: number, limit: number) {
  const total = jobs.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  return {
    data: jobs.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total,
      total_pages: totalPages,
      has_next: page < totalPages,
      has_previous: page > 1,
    },
  };
}

export function getDemoJobIntelligence(filters: JobIntelligenceFilters): JobIntelligenceResponse {
  const jobs = DEMO_JOB_POSTS.filter((job) => {
    if (filters.country && !`${job.location.country ?? ""} ${job.location.city ?? ""}`.toLowerCase().includes(filters.country.toLowerCase())) return false;
    if (filters.is_remote !== undefined && (job.work_type === "Remote") !== filters.is_remote) return false;
    if (filters.sponsorship !== undefined && job.sponsorship_available !== filters.sponsorship) return false;
    if (filters.platform && job.platform_name !== filters.platform) return false;
    if (filters.min_ats_score !== undefined && job.ats_match_score < filters.min_ats_score) return false;
    return true;
  });

  return {
    ...paginate(jobs, filters.page, filters.limit),
    ats: { source: "not_available", profile_skill_count: 0 },
    is_demo_data: true,
  };
}

export async function getJobIntelligence(
  userId: string,
  filters: JobIntelligenceFilters,
): Promise<JobIntelligenceResponse> {
  const profile = await getCandidateAtsProfile(userId);
  const where = buildWhere(filters);
  const ats = {
    source: (profile && profile.skills.length > 0 ? "candidate_profile" : "not_available") as JobIntelligenceResponse["ats"]["source"],
    profile_skill_count: profile?.skills.length ?? 0,
  };
  const orderBy: Prisma.JobOrderByWithRelationInput[] = [{ postedAt: "desc" }, { createdAt: "desc" }];

  // The ATS score is derived per candidate, so an ATS threshold cannot be pushed
  // into SQL: score a bounded window of matching rows, then paginate the result.
  if (filters.min_ats_score !== undefined) {
    const rows = await db.job.findMany({ where, include: jobInclude, orderBy, take: ATS_FILTER_SCAN_LIMIT });
    const jobs = rows
      .map((row) => toJobPost(row, profile))
      .filter((job) => job.ats_match_score >= filters.min_ats_score!)
      .sort((left, right) => right.ats_match_score - left.ats_match_score);
    return { ...paginate(jobs, filters.page, filters.limit), ats, is_demo_data: false };
  }

  const [total, rows] = await Promise.all([
    db.job.count({ where }),
    db.job.findMany({
      where,
      include: jobInclude,
      orderBy,
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / filters.limit));

  return {
    data: rows.map((row) => toJobPost(row, profile)),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      total_pages: totalPages,
      has_next: filters.page < totalPages,
      has_previous: filters.page > 1,
    },
    ats,
    is_demo_data: false,
  };
}

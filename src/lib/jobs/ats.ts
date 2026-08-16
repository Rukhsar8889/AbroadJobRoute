import type { AtsBreakdown, JobPost } from "@/lib/jobs/types";

export type CandidateAtsProfile = {
  skills: string[];
  professionalTitle: string | null;
  targetRoles: string[];
  targetCountries: string[];
  remotePreference: string | null;
  sponsorshipRequired: boolean;
};

export type AtsJobInput = {
  requiredSkills: string[];
  designation: string;
  description?: string;
  workType: JobPost["work_type"];
  sponsorshipAvailable: boolean;
  country: string | null;
};

const WEIGHTS = { skills: 0.7, role: 0.2, preferences: 0.1 } as const;

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9+#.]+/g, " ").trim();
}

function tokenize(value: string): string[] {
  return normalize(value).split(" ").filter((token) => token.length > 2);
}

function skillMatches(skill: string, candidateSkills: string[], description: string): boolean {
  const normalized = normalize(skill);
  if (!normalized) return false;
  if (candidateSkills.some((candidate) => candidate === normalized)) return true;
  if (candidateSkills.some((candidate) => candidate.includes(normalized) || normalized.includes(candidate))) return true;
  return description.length > 0 && candidateSkills.some((candidate) => description.includes(candidate) && normalized.includes(candidate));
}

function ratio(matched: number, total: number): number {
  return total === 0 ? 0 : matched / total;
}

/**
 * Deterministic candidate/job ATS match, calculated entirely in application code:
 * required-skill coverage (70%), role affinity (20%) and preference alignment (10%).
 */
export function calculateAtsMatch(job: AtsJobInput, profile: CandidateAtsProfile | null): { score: number; breakdown: AtsBreakdown } {
  const emptyBreakdown: AtsBreakdown = {
    skills_score: 0,
    role_score: 0,
    preference_score: 0,
    matched_skills: [],
    missing_skills: job.requiredSkills,
  };

  if (!profile || profile.skills.length === 0) return { score: 0, breakdown: emptyBreakdown };

  const candidateSkills = profile.skills.map(normalize).filter(Boolean);
  const description = normalize(job.description ?? "");

  const matched = job.requiredSkills.filter((skill) => skillMatches(skill, candidateSkills, description));
  const missing = job.requiredSkills.filter((skill) => !matched.includes(skill));
  const skillsScore = Math.round(ratio(matched.length, job.requiredSkills.length) * 100);

  const roleTokens = new Set(tokenize([profile.professionalTitle ?? "", ...profile.targetRoles].join(" ")));
  const designationTokens = tokenize(job.designation);
  const roleOverlap = designationTokens.filter((token) => roleTokens.has(token)).length;
  const roleScore = Math.round(ratio(roleOverlap, designationTokens.length) * 100);

  const preferenceChecks: boolean[] = [];
  if (profile.remotePreference) {
    const wantsRemote = normalize(profile.remotePreference).includes("remote");
    preferenceChecks.push(wantsRemote ? job.workType === "Remote" || job.workType === "Hybrid" : job.workType !== "Unspecified");
  }
  if (profile.sponsorshipRequired) preferenceChecks.push(job.sponsorshipAvailable);
  if (profile.targetCountries.length > 0) {
    const targets = profile.targetCountries.map(normalize);
    const country = normalize(job.country ?? "");
    preferenceChecks.push(country.length > 0 && targets.some((target) => target === country || target.includes(country) || country.includes(target)));
  }
  const preferenceScore = preferenceChecks.length === 0
    ? skillsScore
    : Math.round(ratio(preferenceChecks.filter(Boolean).length, preferenceChecks.length) * 100);

  const score = Math.round(skillsScore * WEIGHTS.skills + roleScore * WEIGHTS.role + preferenceScore * WEIGHTS.preferences);

  return {
    score: Math.max(0, Math.min(100, score)),
    breakdown: {
      skills_score: skillsScore,
      role_score: roleScore,
      preference_score: preferenceScore,
      matched_skills: matched,
      missing_skills: missing,
    },
  };
}

export function atsTier(score: number): "strong" | "moderate" | "low" {
  if (score >= 75) return "strong";
  if (score >= 50) return "moderate";
  return "low";
}

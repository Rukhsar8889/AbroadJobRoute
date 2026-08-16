import { RemoteType, SponsorshipStatus } from "@/generated/prisma/enums";
import { canonicalSkill } from "@/lib/jobs/skills";

export type CandidateSnapshot = {
  skills: string[];
  totalExperienceMonths: number;
  seniority?: string | null;
  countryCode?: string | null;
  educationLevels: string[];
  languages: string[];
  targetCountries: string[];
  remotePreference?: string | null;
  sponsorshipRequired: boolean;
  minimumSalary?: number | null;
  cvEvidenceRatio: number;
};

export type MatchableJob = {
  countryCode?: string | null;
  remoteType: RemoteType;
  seniority?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  requirement?: {
    requiredSkills: string[];
    preferredSkills: string[];
    requiredExperienceMonths?: number | null;
    educationRequirements: string[];
    languages: string[];
  } | null;
  skills: string[];
  sponsorship?: { status: SponsorshipStatus } | null;
};

export type MatchResult = {
  overallScore: number;
  technicalScore: number;
  experienceScore: number;
  locationScore: number;
  remoteScore: number;
  sponsorshipScore: number;
  salaryScore: number;
  educationScore: number;
  cvEvidenceScore: number;
  strengths: string[];
  gaps: string[];
  explanation: string;
  confidence: number;
};

const WEIGHTS = {
  technical: 0.3,
  experience: 0.18,
  location: 0.12,
  remote: 0.08,
  sponsorship: 0.16,
  salary: 0.06,
  education: 0.05,
  cvEvidence: 0.05,
} as const;

const SENIORITY_ORDER = ["internship", "junior", "mid", "senior", "lead", "principal"];

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function scoreSkills(candidateSkills: string[], job: MatchableJob) {
  const owned = new Set(candidateSkills.map((skill) => canonicalSkill(skill).toLowerCase()));
  const required = (job.requirement?.requiredSkills.length ? job.requirement.requiredSkills : job.skills).map((skill) => canonicalSkill(skill));
  const preferred = (job.requirement?.preferredSkills ?? []).map((skill) => canonicalSkill(skill));
  if (required.length === 0 && preferred.length === 0) return { score: 50, matched: [], missing: [] };
  const matchedRequired = required.filter((skill) => owned.has(skill.toLowerCase()));
  const matchedPreferred = preferred.filter((skill) => owned.has(skill.toLowerCase()));
  const requiredRatio = required.length ? matchedRequired.length / required.length : 1;
  const preferredRatio = preferred.length ? matchedPreferred.length / preferred.length : 0;
  const score = required.length ? requiredRatio * 85 + preferredRatio * 15 : preferredRatio * 100;
  return {
    score: clamp(score),
    matched: [...matchedRequired, ...matchedPreferred],
    missing: required.filter((skill) => !owned.has(skill.toLowerCase())),
  };
}

function scoreExperience(candidate: CandidateSnapshot, job: MatchableJob) {
  const requiredMonths = job.requirement?.requiredExperienceMonths ?? undefined;
  if (!requiredMonths) {
    const candidateLevel = candidate.seniority ? SENIORITY_ORDER.indexOf(candidate.seniority) : -1;
    const jobLevel = job.seniority ? SENIORITY_ORDER.indexOf(job.seniority) : -1;
    if (candidateLevel === -1 || jobLevel === -1) return { score: 55, note: "No explicit experience requirement was published." };
    const distance = Math.abs(candidateLevel - jobLevel);
    return { score: clamp(100 - distance * 22), note: `Seniority ${candidate.seniority} compared with ${job.seniority}.` };
  }
  const ratio = candidate.totalExperienceMonths / requiredMonths;
  if (ratio >= 1) return { score: clamp(90 + Math.min(10, (ratio - 1) * 10)), note: `${Math.round(candidate.totalExperienceMonths / 12)} years against ${Math.round(requiredMonths / 12)} required.` };
  return { score: clamp(ratio * 90), note: `${Math.round(candidate.totalExperienceMonths / 12)} years against ${Math.round(requiredMonths / 12)} required.` };
}

function scoreLocation(candidate: CandidateSnapshot, job: MatchableJob) {
  if (!job.countryCode) return 50;
  if (candidate.targetCountries.map((code) => code.toUpperCase()).includes(job.countryCode.toUpperCase())) return 100;
  if (candidate.countryCode && candidate.countryCode.toUpperCase() === job.countryCode.toUpperCase()) return 90;
  if (candidate.targetCountries.length === 0) return 55;
  return job.remoteType === RemoteType.REMOTE ? 70 : 25;
}

function scoreRemote(candidate: CandidateSnapshot, job: MatchableJob) {
  const preference = (candidate.remotePreference ?? "any").toLowerCase();
  if (preference === "any" || preference === "") return 70;
  if (preference.includes("remote")) {
    if (job.remoteType === RemoteType.REMOTE) return 100;
    if (job.remoteType === RemoteType.REMOTE_WITH_COUNTRY_RESTRICTIONS) return 80;
    if (job.remoteType === RemoteType.HYBRID) return 55;
    if (job.remoteType === RemoteType.ONSITE) return 20;
    return 50;
  }
  if (preference.includes("hybrid")) return job.remoteType === RemoteType.HYBRID ? 100 : job.remoteType === RemoteType.ONSITE ? 65 : 60;
  return job.remoteType === RemoteType.ONSITE ? 100 : job.remoteType === RemoteType.HYBRID ? 70 : 45;
}

function scoreSponsorship(candidate: CandidateSnapshot, job: MatchableJob) {
  if (!candidate.sponsorshipRequired) return 85;
  switch (job.sponsorship?.status) {
    case SponsorshipStatus.EXPLICITLY_SUPPORTED:
      return 100;
    case SponsorshipStatus.STRONG_EVIDENCE:
      return 85;
    case SponsorshipStatus.POSSIBLE:
      return 65;
    case SponsorshipStatus.UNCLEAR:
      return 45;
    case SponsorshipStatus.NOT_SUPPORTED:
      return 0;
    default:
      return job.remoteType === RemoteType.REMOTE ? 60 : 30;
  }
}

function scoreSalary(candidate: CandidateSnapshot, job: MatchableJob) {
  if (!candidate.minimumSalary) return 70;
  const offered = job.salaryMax ?? job.salaryMin;
  if (!offered) return 55;
  const ratio = offered / candidate.minimumSalary;
  return clamp(ratio >= 1 ? 100 : ratio * 80);
}

function scoreEducation(candidate: CandidateSnapshot, job: MatchableJob) {
  const requirements = job.requirement?.educationRequirements ?? [];
  if (requirements.length === 0) return 70;
  const owned = candidate.educationLevels.join(" ").toLowerCase();
  const satisfied = requirements.some((requirement) =>
    ["phd", "master", "msc", "bachelor", "bsc", "diploma", "degree"].some((level) => requirement.toLowerCase().includes(level) && owned.includes(level === "degree" ? "" : level)),
  );
  return satisfied ? 95 : owned ? 55 : 30;
}

export function calculateMatch(candidate: CandidateSnapshot, job: MatchableJob): MatchResult {
  const skills = scoreSkills(candidate.skills, job);
  const experience = scoreExperience(candidate, job);
  const location = scoreLocation(candidate, job);
  const remote = scoreRemote(candidate, job);
  const sponsorship = scoreSponsorship(candidate, job);
  const salary = scoreSalary(candidate, job);
  const education = scoreEducation(candidate, job);
  const cvEvidence = clamp(candidate.cvEvidenceRatio * 100);

  const overall = clamp(
    skills.score * WEIGHTS.technical +
      experience.score * WEIGHTS.experience +
      location * WEIGHTS.location +
      remote * WEIGHTS.remote +
      sponsorship * WEIGHTS.sponsorship +
      salary * WEIGHTS.salary +
      education * WEIGHTS.education +
      cvEvidence * WEIGHTS.cvEvidence,
  );

  const strengths: string[] = [];
  const gaps: string[] = [];
  if (skills.matched.length) strengths.push(`Matches ${skills.matched.length} required or preferred skills: ${skills.matched.slice(0, 6).join(", ")}.`);
  if (skills.missing.length) gaps.push(`Missing evidence for: ${skills.missing.slice(0, 6).join(", ")}.`);
  if (experience.score >= 80) strengths.push(`Experience level fits (${experience.note}).`);
  else gaps.push(`Experience shortfall (${experience.note}).`);
  if (sponsorship >= 85 && candidate.sponsorshipRequired) strengths.push("Sponsorship evidence supports your work-authorization need.");
  if (sponsorship <= 45 && candidate.sponsorshipRequired) gaps.push("Sponsorship evidence is weak or absent for a role you need sponsorship for.");
  if (location >= 90) strengths.push("Job country is on your target list.");
  else if (location <= 30) gaps.push("Job country is outside your target countries.");
  if (candidate.cvEvidenceRatio < 0.6) gaps.push("Parts of your profile are not yet backed by master CV evidence.");

  return {
    overallScore: overall,
    technicalScore: skills.score,
    experienceScore: experience.score,
    locationScore: location,
    remoteScore: remote,
    sponsorshipScore: sponsorship,
    salaryScore: salary,
    educationScore: education,
    cvEvidenceScore: cvEvidence,
    strengths,
    gaps,
    explanation: `Deterministic score from skills (${skills.score}), experience (${experience.score}), location (${location}), remote fit (${remote}), sponsorship (${sponsorship}), salary (${salary}), education (${education}), CV evidence (${cvEvidence}).`,
    confidence: clamp(50 + (job.requirement ? 25 : 0) + (job.sponsorship ? 15 : 0) + (candidate.skills.length ? 10 : 0)),
  };
}

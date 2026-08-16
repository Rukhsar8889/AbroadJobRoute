import "server-only";

import { db } from "@/lib/db";
import type { CandidateSnapshot } from "@/lib/match/engine";

export type CandidateDossier = {
  userId: string;
  name: string;
  email: string;
  phone?: string | null;
  professionalTitle?: string | null;
  summary?: string | null;
  location?: string | null;
  city?: string | null;
  countryCode?: string | null;
  nationality?: string | null;
  visaStatus?: string | null;
  noticePeriod?: string | null;
  photoUrl?: string | null;
  languages: string[];
  certifications: string[];
  projects: string[];
  references: string[];
  skills: Array<{ name: string; category?: string | null; level?: string | null; years?: number | null; evidence?: string | null }>;
  experience: Array<{
    company: string;
    role: string;
    startDate?: Date | null;
    endDate?: Date | null;
    current: boolean;
    description?: string | null;
    achievements: string[];
    technologies: string[];
    industry?: string | null;
  }>;
  education: Array<{ institution: string; degree?: string | null; field?: string | null; startDate?: Date | null; endDate?: Date | null; grade?: string | null }>;
  links: Array<{ label: string; url: string }>;
  preferences: {
    targetCountries: string[];
    targetRoles: string[];
    remotePreference?: string | null;
    sponsorshipRequired: boolean;
    minimumSalary?: number | null;
    salaryCurrency?: string | null;
    minimumMatchScore: number;
    minimumAuthenticityScore: number;
    maximumApplicationsPerDay: number;
    approvalRequired: boolean;
  };
  totalExperienceMonths: number;
};

function monthsBetween(start?: Date | null, end?: Date | null) {
  if (!start) return 0;
  const finish = end ?? new Date();
  return Math.max(0, Math.round((finish.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30.44)));
}

export async function loadCandidateDossier(userId: string): Promise<CandidateDossier | null> {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      profile: {
        include: {
          preferences: true,
          skills: { orderBy: { name: "asc" } },
          experience: { orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }] },
          education: { orderBy: { endDate: "desc" } },
          links: true,
        },
      },
    },
  });
  if (!user) return null;
  const profile = user.profile;
  const experience = profile?.experience ?? [];
  const computedMonths = experience.reduce((total, item) => total + monthsBetween(item.startDate, item.current ? null : item.endDate), 0);

  return {
    userId: user.id,
    name: user.name ?? user.email.split("@")[0],
    email: user.email,
    phone: profile?.phone,
    professionalTitle: profile?.professionalTitle,
    summary: profile?.summary,
    location: profile?.location,
    city: profile?.city,
    countryCode: profile?.countryCode,
    nationality: profile?.nationality,
    visaStatus: profile?.visaStatus,
    noticePeriod: profile?.noticePeriod,
    photoUrl: profile?.profilePhotoUrl,
    languages: profile?.languages ?? [],
    certifications: profile?.certifications ?? [],
    projects: profile?.projects ?? [],
    references: profile?.references ?? [],
    skills: profile?.skills ?? [],
    experience,
    education: profile?.education ?? [],
    links: profile?.links ?? [],
    preferences: {
      targetCountries: profile?.preferences?.targetCountries ?? [],
      targetRoles: profile?.preferences?.targetRoles ?? [],
      remotePreference: profile?.preferences?.remotePreference,
      sponsorshipRequired: profile?.preferences?.sponsorshipRequired ?? false,
      minimumSalary: profile?.preferences?.minimumSalary,
      salaryCurrency: profile?.preferences?.salaryCurrency,
      minimumMatchScore: profile?.preferences?.minimumMatchScore ?? 0,
      minimumAuthenticityScore: profile?.preferences?.minimumAuthenticityScore ?? 0,
      maximumApplicationsPerDay: profile?.preferences?.maximumApplicationsPerDay ?? 5,
      approvalRequired: profile?.preferences?.approvalRequired ?? true,
    },
    totalExperienceMonths: profile?.totalExperienceMonths ?? computedMonths,
  };
}

export function toCandidateSnapshot(dossier: CandidateDossier): CandidateSnapshot {
  const evidenceBackedSkills = dossier.skills.filter((skill) => Boolean(skill.evidence)).length;
  return {
    skills: dossier.skills.map((skill) => skill.name),
    totalExperienceMonths: dossier.totalExperienceMonths,
    seniority: null,
    countryCode: dossier.countryCode,
    educationLevels: dossier.education.map((item) => [item.degree, item.field].filter(Boolean).join(" ")),
    languages: dossier.languages,
    targetCountries: dossier.preferences.targetCountries,
    remotePreference: dossier.preferences.remotePreference,
    sponsorshipRequired: dossier.preferences.sponsorshipRequired,
    minimumSalary: dossier.preferences.minimumSalary,
    cvEvidenceRatio: dossier.skills.length ? evidenceBackedSkills / dossier.skills.length : 0,
  };
}

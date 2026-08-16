import "server-only";

import { db } from "@/lib/db";

export type ProfileQuickValues = {
  name: string;
  professionalTitle: string;
  summary: string;
  location: string;
  countryCode: string;
  city: string;
  phone: string;
};

export type PreferenceValues = {
  targetCountries: string;
  targetRoles: string;
  remotePreference: string;
  sponsorshipRequired: boolean;
  relocationPreference: boolean;
  minimumSalary: string;
  salaryCurrency: string;
  maximumApplicationsPerDay: string;
};

export type DashboardSummary = {
  name: string | null;
  profileCompletion: number;
  totalApplications: number;
  totalSavedJobs: number;
  totalCVs: number;
  totalMatches: number;
  applicationStatusCounts: Record<string, number>;
  countries: string[];
  targetRoles: string[];
  checklist: ReadonlyArray<{ label: string; complete: boolean }>;
  profileValues: ProfileQuickValues;
  preferenceValues: PreferenceValues;
  skills: ReadonlyArray<{ id: string; name: string; level: string | null; years: number | null }>;
  totalExperience: number;
  totalEducation: number;
};

export type DashboardMatch = {
  title: string;
  company: string;
  location: string;
  score: number;
  focus: "matched" | "review" | "urgent";
  details: ReadonlyArray<{ label: string; value: string }>;
};

export async function getDashboardSummary(userId: string): Promise<DashboardSummary> {
  const [profile, savedJobs, applications, cvs, matches] = await Promise.all([
    db.candidateProfile.findUnique({
      where: { userId },
      include: {
        preferences: true,
        skills: { select: { id: true, name: true, level: true, years: true }, orderBy: { name: "asc" } },
        experience: { select: { role: true } },
        education: { select: { degree: true } },
      },
    }),
    db.savedJob.count({ where: { userId } }),
    db.application.findMany({
      where: { userId },
      select: { status: true },
    }),
    db.cV.count({ where: { userId, deletedAt: null } }),
    db.jobMatch.findMany({
      where: { userId },
      include: { job: { select: { title: true, companyName: true, location: true, remoteType: true } } },
      orderBy: { overallScore: "desc" },
      take: 5,
    }),
  ]);

  const applicationStatusCounts = applications.reduce<Record<string, number>>((accumulator, item) => {
    accumulator[item.status] = (accumulator[item.status] ?? 0) + 1;
    return accumulator;
  }, {});

  const checklist = [
    { label: "Professional title", complete: Boolean(profile?.professionalTitle) },
    { label: "Professional summary", complete: Boolean(profile?.summary) },
    { label: "Location", complete: Boolean(profile?.location) },
    { label: "Country", complete: Boolean(profile?.countryCode) },
    { label: "City", complete: Boolean(profile?.city) },
    { label: "Phone", complete: Boolean(profile?.phone) },
    { label: "Skills", complete: Boolean(profile?.skills.length) },
    { label: "Work experience", complete: Boolean(profile?.experience.length) },
    { label: "Education", complete: Boolean(profile?.education.length) },
  ];

  const profileCompletion = Math.round((checklist.filter((item) => item.complete).length / checklist.length) * 100);

  const countryNames = profile?.preferences?.targetCountries ?? [];
  const targetRoles = profile?.preferences?.targetRoles ?? [];

  const user = await db.user.findUnique({ where: { id: userId }, select: { name: true } });

  const preferences = profile?.preferences;

  return {
    name: user?.name ?? null,
    profileCompletion,
    checklist,
    profileValues: {
      name: user?.name ?? "",
      professionalTitle: profile?.professionalTitle ?? "",
      summary: profile?.summary ?? "",
      location: profile?.location ?? "",
      countryCode: profile?.countryCode ?? "",
      city: profile?.city ?? "",
      phone: profile?.phone ?? "",
    },
    preferenceValues: {
      targetCountries: (preferences?.targetCountries ?? []).join(", "),
      targetRoles: (preferences?.targetRoles ?? []).join(", "),
      remotePreference: preferences?.remotePreference ?? "",
      sponsorshipRequired: preferences?.sponsorshipRequired ?? false,
      relocationPreference: preferences?.relocationPreference ?? false,
      minimumSalary: preferences?.minimumSalary ? String(preferences.minimumSalary) : "",
      salaryCurrency: preferences?.salaryCurrency ?? "",
      maximumApplicationsPerDay: String(preferences?.maximumApplicationsPerDay ?? 5),
    },
    skills: profile?.skills.map((skill) => ({ id: skill.id, name: skill.name, level: skill.level, years: skill.years })) ?? [],
    totalExperience: profile?.experience.length ?? 0,
    totalEducation: profile?.education.length ?? 0,
    totalApplications: applications.length,
    totalSavedJobs: savedJobs,
    totalCVs: cvs,
    totalMatches: matches.length,
    applicationStatusCounts,
    countries: countryNames,
    targetRoles,
  };
}

export async function getDashboardMatches(userId: string): Promise<DashboardMatch[]> {
  const matches = await db.jobMatch.findMany({
    where: { userId },
    include: {
      job: {
        select: {
          title: true,
          companyName: true,
          location: true,
          remoteType: true,
        },
      },
    },
    orderBy: { overallScore: "desc" },
    take: 5,
  });

  return matches.map((entry) => ({
    title: entry.job.title,
    company: entry.job.companyName,
    location: entry.job.location ?? entry.job.remoteType,
    score: entry.overallScore,
    focus: entry.overallScore >= 90 ? "matched" : entry.overallScore >= 80 ? "review" : "urgent",
    details: [
      { label: "Role fit", value: `${entry.technicalScore}%` },
      { label: "Experience", value: `${entry.experienceScore}%` },
      { label: "Location", value: `${entry.locationScore}%` },
    ],
  }));
}

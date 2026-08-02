import "server-only";

import { db } from "@/lib/db";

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
};

export type DashboardMatch = {
  title: string;
  company: string;
  location: string;
  score: number;
  focus: "matched" | "review" | "urgent";
  details: Array<{ label: string; value: string }>;
};

export async function getDashboardSummary(userId: string): Promise<DashboardSummary> {
  const [profile, savedJobs, applications, cvs, matches] = await Promise.all([
    db.candidateProfile.findUnique({
      where: { userId },
      include: {
        preferences: true,
        skills: { select: { name: true } },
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

  const completedProfileFields = [
    profile?.professionalTitle,
    profile?.summary,
    profile?.location,
    profile?.countryCode,
    profile?.city,
    profile?.phone,
    profile?.skills.length,
    profile?.experience.length,
    profile?.education.length,
  ].filter(Boolean);

  const profileCompletion = Math.min(100, Math.round((completedProfileFields.length / 9) * 100));

  const countryNames = profile?.preferences?.targetCountries ?? [];
  const targetRoles = profile?.preferences?.targetRoles ?? [];

  return {
    name: profile?.user?.name ?? null,
    profileCompletion,
    totalApplications: applications.length,
    totalSavedJobs: savedJobs,
    totalCVs: cvs,
    totalMatches: matches.length,
    applicationStatusCounts,
    countries: countryNames,
    targetRoles,
  };
}

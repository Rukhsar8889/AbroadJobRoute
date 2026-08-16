import "server-only";

import { z } from "zod";
import { db } from "@/lib/db";
import { ExperienceLevel } from "@/generated/prisma/enums";

export const EXPERIENCE_LEVELS = [
  { value: "ENTRY_LEVEL", label: "Entry Level" },
  { value: "MID_LEVEL", label: "Mid Level" },
  { value: "SENIOR_LEVEL", label: "Senior Level" },
  { value: "OTHER", label: "Other" },
] as const satisfies ReadonlyArray<{ value: ExperienceLevel; label: string }>;

export const experienceLevelSchema = z.enum(["ENTRY_LEVEL", "MID_LEVEL", "SENIOR_LEVEL", "OTHER"]);

export type CandidateProfileValues = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  experienceLevel: ExperienceLevel | null;
  resumeUrl: string | null;
  resumeFileName: string | null;
  coverLetter: string;
  hasProfile: boolean;
};

export async function getCandidateProfileValues(userId: string): Promise<CandidateProfileValues> {
  const [profile, user] = await Promise.all([
    db.candidateProfile.findUnique({
      where: { userId },
      select: {
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        experienceLevel: true,
        resumeUrl: true,
        resumeFileName: true,
        coverLetter: true,
      },
    }),
    db.user.findUnique({ where: { id: userId }, select: { email: true, name: true } }),
  ]);

  const [fallbackFirstName = "", ...fallbackLastNameParts] = (user?.name ?? "").trim().split(/\s+/);

  return {
    firstName: profile?.firstName ?? fallbackFirstName,
    lastName: profile?.lastName ?? fallbackLastNameParts.join(" "),
    email: profile?.email ?? user?.email ?? "",
    phoneNumber: profile?.phone ?? "",
    experienceLevel: profile?.experienceLevel ?? null,
    resumeUrl: profile?.resumeUrl ?? null,
    resumeFileName: profile?.resumeFileName ?? null,
    coverLetter: profile?.coverLetter ?? "",
    hasProfile: Boolean(profile),
  };
}

export async function getOpenPositions() {
  return db.job.findMany({
    where: { status: "ACTIVE" },
    select: {
      id: true,
      title: true,
      companyName: true,
      location: true,
      city: true,
      countryCode: true,
      remoteType: true,
      employmentType: true,
      postedAt: true,
    },
    orderBy: [{ postedAt: "desc" }, { createdAt: "desc" }],
    take: 200,
  });
}

export type OpenPosition = Awaited<ReturnType<typeof getOpenPositions>>[number];

export function formatPositionLocation(position: {
  location: string | null;
  city: string | null;
  countryCode: string | null;
  remoteType: string;
}) {
  const derived = [position.city, position.countryCode].filter(Boolean).join(", ");
  return position.location ?? (derived || position.remoteType);
}

import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const list = z
  .string()
  .max(600)
  .optional()
  .transform((value) =>
    (value ?? "")
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean),
  );

const schema = z.object({
  targetCountries: list,
  targetRoles: list,
  remotePreference: z.string().trim().max(40).optional(),
  sponsorshipRequired: z.boolean().optional(),
  relocationPreference: z.boolean().optional(),
  minimumSalary: z.string().trim().max(12).optional(),
  salaryCurrency: z.string().trim().max(8).optional(),
  maximumApplicationsPerDay: z.string().trim().max(4).optional(),
});

function toInteger(value: string | undefined, fallback: number | null) {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to update your preferences." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Please check the preference fields and try again." }, { status: 400 });

  const perDay = Math.min(50, Math.max(1, toInteger(parsed.data.maximumApplicationsPerDay, 5) ?? 5));
  const data = {
    targetCountries: parsed.data.targetCountries,
    targetRoles: parsed.data.targetRoles,
    remotePreference: parsed.data.remotePreference || null,
    sponsorshipRequired: parsed.data.sponsorshipRequired ?? false,
    relocationPreference: parsed.data.relocationPreference ?? false,
    minimumSalary: toInteger(parsed.data.minimumSalary, null),
    salaryCurrency: parsed.data.salaryCurrency || null,
    maximumApplicationsPerDay: perDay,
  };

  try {
    const profile = await db.candidateProfile.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id } });
    await db.candidatePreference.upsert({ where: { profileId: profile.id }, update: data, create: { profileId: profile.id, ...data } });
    return Response.json({ message: "Job preferences saved." });
  } catch {
    return Response.json({ error: "The database is temporarily unavailable. Your changes were not saved." }, { status: 503 });
  }
}

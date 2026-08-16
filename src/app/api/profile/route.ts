import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { experienceLevelSchema, getCandidateProfileValues } from "@/lib/candidate";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  firstName: z.string().trim().max(100).optional().default(""),
  lastName: z.string().trim().max(100).optional().default(""),
  email: z.string().trim().email().max(200).or(z.literal("")).optional().default(""),
  professionalTitle: z.string().trim().max(160),
  summary: z.string().trim().max(3000),
  location: z.string().trim().max(160),
  countryCode: z.string().trim().max(3),
  city: z.string().trim().max(100),
  phone: z.string().trim().max(40),
  experienceLevel: experienceLevelSchema.or(z.literal("")).optional().default(""),
  coverLetter: z.string().trim().max(10000).optional().default(""),
  certifications: z.string().max(5000).optional(),
  projects: z.string().max(5000).optional(),
  references: z.string().max(5000).optional(),
});

function toList(value: string | undefined) {
  return value?.split("\n").map((entry) => entry.trim()).filter(Boolean) ?? [];
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to view your profile." }, { status: 401 });
  try {
    return Response.json({ profile: await getCandidateProfileValues(user.id) }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "The database is temporarily unavailable." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to edit your profile." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const result = schema.safeParse(body);
  if (!result.success) return Response.json({ error: "Please check the profile fields and try again." }, { status: 400 });

  const { name, certifications, projects, references, experienceLevel, email, coverLetter, ...profileData } = result.data;

  const profileValues = {
    ...profileData,
    email: email || null,
    experienceLevel: experienceLevel || null,
    coverLetter: coverLetter || null,
    certifications: toList(certifications),
    projects: toList(projects),
    references: toList(references),
  };

  try {
    await db.$transaction([
      db.user.update({ where: { id: user.id }, data: { name } }),
      db.candidateProfile.upsert({
        where: { userId: user.id },
        update: profileValues,
        create: { userId: user.id, ...profileValues },
      }),
    ]);
    return Response.json({ message: "Profile saved." });
  } catch {
    return Response.json({ error: "The database is temporarily unavailable. Your changes were not saved." }, { status: 503 });
  }
}

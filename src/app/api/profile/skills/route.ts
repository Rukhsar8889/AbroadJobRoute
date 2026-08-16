import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(1).max(80),
  level: z.string().trim().max(40).optional(),
  years: z.string().trim().max(5).optional(),
  category: z.string().trim().max(60).optional(),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to add skills." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "A skill name is required." }, { status: 400 });

  const years = parsed.data.years ? Number.parseFloat(parsed.data.years) : null;

  try {
    const profile = await db.candidateProfile.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id } });
    const skill = await db.candidateSkill.create({
      data: {
        profileId: profile.id,
        name: parsed.data.name,
        level: parsed.data.level || null,
        category: parsed.data.category || null,
        years: years !== null && Number.isFinite(years) ? years : null,
      },
    });
    return Response.json({ id: skill.id, message: "Skill saved." }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "That skill is already on your profile." }, { status: 409 });
    }
    return Response.json({ error: "The database is temporarily unavailable. Your changes were not saved." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to remove skills." }, { status: 401 });

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "A skill id is required." }, { status: 400 });

  try {
    const profile = await db.candidateProfile.findUnique({ where: { userId: user.id }, select: { id: true } });
    if (!profile) return Response.json({ error: "Skill not found." }, { status: 404 });
    const deleted = await db.candidateSkill.deleteMany({ where: { id, profileId: profile.id } });
    if (!deleted.count) return Response.json({ error: "Skill not found." }, { status: 404 });
    return Response.json({ message: "Skill removed." });
  } catch {
    return Response.json({ error: "The database is temporarily unavailable. Your changes were not saved." }, { status: 503 });
  }
}

import { createSession, hashPassword } from "@/lib/auth";
import { authFailureResponse } from "@/lib/auth-errors";
import { db } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()), password: z.string().min(12).max(128) });

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request body." }, { status: 400 }); }
  const result = schema.safeParse(body);
  if (!result.success) return Response.json({ error: "Please provide a valid name, email, and password of at least 12 characters." }, { status: 400 });
  try {
    const existing = await db.user.findUnique({ where: { email: result.data.email } });
    if (existing) return Response.json({ error: "An account already exists for this email." }, { status: 409 });
    const user = await db.user.create({ data: { name: result.data.name, email: result.data.email, passwordHash: await hashPassword(result.data.password), profile: { create: { preferences: { create: {} } } } } });
    await createSession(user.id);
    return Response.json({ id: user.id, email: user.email }, { status: 201 });
  } catch (error) {
    return authFailureResponse(error);
  }
}

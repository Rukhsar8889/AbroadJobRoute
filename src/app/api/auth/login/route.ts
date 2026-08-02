import { createSession, verifyPassword } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const schema = z.object({ email: z.string().trim().email().transform((value) => value.toLowerCase()), password: z.string().min(1).max(128) });
export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const result = schema.safeParse(body);
  if (!result.success) return Response.json({ error: "Invalid email or password." }, { status: 400 });
  const user = await db.user.findFirst({ where: { email: result.data.email, deletedAt: null } });
  if (!user || !(await verifyPassword(result.data.password, user.passwordHash))) return Response.json({ error: "Invalid email or password." }, { status: 401 });
  await createSession(user.id);
  return Response.json({ id: user.id, email: user.email });
}

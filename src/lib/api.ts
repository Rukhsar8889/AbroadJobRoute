import "server-only";

import { getCurrentUser } from "@/lib/auth";
import type { User } from "@/generated/prisma/client";

export function problem(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function requireUser(): Promise<{ user: User } | { response: Response }> {
  const user = await getCurrentUser();
  if (!user) return { response: problem("Sign in to continue.", 401) };
  return { user };
}

export async function readJson(request: Request): Promise<{ body: unknown } | { response: Response }> {
  try {
    return { body: await request.json() };
  } catch {
    return { response: problem("Invalid JSON body.", 400) };
  }
}

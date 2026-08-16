import { createSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { randomBytes } from "crypto";
import { cookies } from "next/headers";

const STATE_COOKIE = "abroadjobroute_google_state";
type GoogleIdentity = { email?: string; email_verified?: boolean; name?: string; picture?: string };

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expectedState = (await cookies()).get(STATE_COOKIE)?.value;
  (await cookies()).delete(STATE_COOKIE);
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!code || !state || !expectedState || state !== expectedState || !clientId || !clientSecret) return Response.redirect(new URL("/login?error=google_failed", request.url));
  const callback = new URL("/api/auth/google/callback", request.url).toString();
  try {
    const tokens = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: callback, grant_type: "authorization_code" }), cache: "no-store" });
    const tokenPayload = (await tokens.json()) as { access_token?: string };
    if (!tokens.ok || !tokenPayload.access_token) throw new Error("Google token exchange failed");
    const identityResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${tokenPayload.access_token}` }, cache: "no-store" });
    const identity = (await identityResponse.json()) as GoogleIdentity;
    if (!identityResponse.ok || !identity.email || identity.email_verified !== true) throw new Error("Google identity could not be verified");
    const email = identity.email.toLowerCase();
    const existing = await db.user.findUnique({ where: { email }, select: { deletedAt: true } });
    if (existing?.deletedAt) return Response.redirect(new URL("/login?error=google_failed", request.url));
    const user = await db.user.upsert({ where: { email }, update: { name: identity.name ?? undefined, imageUrl: identity.picture ?? undefined, emailVerifiedAt: new Date() }, create: { email, name: identity.name, imageUrl: identity.picture, emailVerifiedAt: new Date(), passwordHash: randomBytes(48).toString("hex"), profile: { create: { preferences: { create: {} } } } } });
    await createSession(user.id);
    return Response.redirect(new URL("/dashboard", request.url));
  } catch {
    return Response.redirect(new URL("/login?error=google_failed", request.url));
  }
}

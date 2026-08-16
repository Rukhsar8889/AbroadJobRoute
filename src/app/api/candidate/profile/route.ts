import { getCurrentUser } from "@/lib/auth";
import { getCandidateProfileValues } from "@/lib/candidate";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to load your candidate profile." }, { status: 401 });

  try {
    const profile = await getCandidateProfileValues(user.id);
    return Response.json({ profile }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "The database is temporarily unavailable." }, { status: 503 });
  }
}

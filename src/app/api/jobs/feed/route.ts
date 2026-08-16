import { requireUser } from "@/lib/api";
import { getMatchedJobFeed } from "@/lib/discovery/feed";

export async function GET(request: Request) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const params = new URL(request.url).searchParams;
  const minimumScore = Number(params.get("minimumScore") ?? 0);
  const jobs = await getMatchedJobFeed(auth.user.id, {
    minimumScore: Number.isFinite(minimumScore) ? Math.max(0, Math.min(100, minimumScore)) : 0,
    limit: 200,
  });
  return Response.json({ jobs });
}

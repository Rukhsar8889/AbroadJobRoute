import { GLOBAL_JOB_PLATFORMS } from "@/config/globalJobPlatforms";
import { problem, requireUser } from "@/lib/api";
import { planPlatformSearches } from "@/lib/discovery/platform-matcher";
import { loadCandidateDossier } from "@/lib/match/candidate";

export async function GET() {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const dossier = await loadCandidateDossier(auth.user.id);
  if (!dossier) return problem("Complete your candidate profile to see matched platforms.", 400);
  return Response.json({ total: GLOBAL_JOB_PLATFORMS.length, plans: planPlatformSearches(dossier) });
}

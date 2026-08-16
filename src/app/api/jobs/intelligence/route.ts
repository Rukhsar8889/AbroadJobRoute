import { getCurrentUser } from "@/lib/auth";
import { jobIntelligenceQuerySchema } from "@/lib/jobs/filters";
import { getDemoJobIntelligence, getJobIntelligence } from "@/lib/jobs/intelligence";
import type { JobIntelligenceFilters } from "@/lib/jobs/types";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = jobIntelligenceQuerySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) {
    return Response.json({ error: "Unsupported job intelligence filters." }, { status: 400 });
  }

  const { demo, ...filters } = parsed.data;
  const jobFilters: JobIntelligenceFilters = filters;

  if (demo) {
    if (process.env.NODE_ENV === "production") {
      return Response.json({ error: "Demo job data is disabled in production." }, { status: 403 });
    }
    return Response.json(getDemoJobIntelligence(jobFilters));
  }

  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to view job intelligence." }, { status: 401 });

  try {
    return Response.json(await getJobIntelligence(user.id, jobFilters));
  } catch {
    return Response.json(
      { error: "The job database is temporarily unavailable. No job intelligence could be loaded." },
      { status: 503 },
    );
  }
}

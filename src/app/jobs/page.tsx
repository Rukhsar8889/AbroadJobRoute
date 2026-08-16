import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { JobFeed } from "@/components/job-feed";
import { JobImport } from "@/components/job-import";
import { getCurrentUser } from "@/lib/auth";
import { getMatchedJobFeed } from "@/lib/discovery/feed";
import { planPlatformSearches } from "@/lib/discovery/platform-matcher";
import { loadCandidateDossier } from "@/lib/match/candidate";

export default async function JobsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [jobs, dossier] = await Promise.all([getMatchedJobFeed(user.id, { limit: 100 }), loadCandidateDossier(user.id)]);
  const plans = dossier ? planPlatformSearches(dossier, { limit: 12 }) : [];

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">JOB INTELLIGENCE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Sponsored &amp; remote job discovery</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Every score below is derived from the posting text you or a permitted source supplied. Sponsorship and authenticity are evidence-based indicators, not guarantees.
          </p>
        </section>
        <JobImport />
        <JobFeed jobs={jobs} plans={plans} />
      </div>
    </AppShell>
  );
}

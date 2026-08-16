import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { JobIntelligenceBoard } from "@/components/job-intelligence-board";
import { getCurrentUser } from "@/lib/auth";

export default async function JobIntelligencePage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const { demo } = await searchParams;
  const isDemo = process.env.NODE_ENV !== "production" && (demo === "1" || demo === "true");

  if (!isDemo) {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">JOB INTELLIGENCE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Aggregated job intelligence</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            Jobs collected from permitted sources, with the work model, sponsorship evidence and your calculated ATS
            match on every card. Filter by country, work model, sponsorship, platform or minimum match score.
          </p>
        </section>
        <JobIntelligenceBoard demo={isDemo} />
      </div>
    </AppShell>
  );
}

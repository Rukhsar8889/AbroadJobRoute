import { AppShell } from "@/components/app-shell";
import { DashboardOverview } from "@/components/dashboard-overview";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardMatches, getDashboardSummary } from "@/lib/dashboard";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [summary, matches] = await Promise.all([
    getDashboardSummary(user.id),
    getDashboardMatches(user.id),
  ]);

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">CANDIDATE DASHBOARD</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            {summary.name ? `${summary.name.split(" ")[0]}'s application workspace` : "Your application workspace"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Review matches, track progress across your application pipeline, and keep the next action clear.
          </p>
        </section>
        <DashboardOverview summary={summary} matches={matches} />
      </div>
    </AppShell>
  );
}

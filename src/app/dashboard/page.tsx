import { AppShell } from "@/components/app-shell";
import { DashboardOverview } from "@/components/dashboard-overview";

export default function DashboardPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">CANDIDATE DASHBOARD</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Your application workspace</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Review matches, track progress across your application pipeline, and keep the next action clear.
          </p>
        </section>
        <DashboardOverview />
      </div>
    </AppShell>
  );
}

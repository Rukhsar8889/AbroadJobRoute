import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [applications, savedJobs, matches, cvs] = await Promise.all([
    db.application.findMany({ where: { userId: user.id }, select: { status: true, appliedAt: true } }),
    db.savedJob.count({ where: { userId: user.id } }),
    db.jobMatch.findMany({ where: { userId: user.id }, select: { overallScore: true } }),
    db.cV.count({ where: { userId: user.id, deletedAt: null } }),
  ]);

  const statusCounts = applications.reduce<Record<string, number>>((accumulator, item) => {
    accumulator[item.status] = (accumulator[item.status] ?? 0) + 1;
    return accumulator;
  }, {});
  const submitted = applications.filter((item) => item.appliedAt).length;
  const averageMatch = matches.length
    ? Math.round(matches.reduce((total, item) => total + item.overallScore, 0) / matches.length)
    : 0;
  const highMatches = matches.filter((item) => item.overallScore >= 75).length;

  const metrics = [
    { label: "Applications tracked", value: applications.length },
    { label: "Submitted", value: submitted },
    { label: "Saved jobs", value: savedJobs },
    { label: "Matches scored", value: matches.length },
    { label: "Matches at 75% or above", value: highMatches },
    { label: "Average match score", value: matches.length ? `${averageMatch}%` : "—" },
    { label: "CVs stored", value: cvs },
  ];

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">ANALYTICS</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Your real application metrics</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Every figure is calculated from your stored records. Nothing is simulated, so counters stay at zero until data exists.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metrics.map((metric) => (
            <div key={metric.label} className="rounded-2xl border bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">{metric.label}</p>
              <p className="mt-2 text-3xl font-semibold text-slate-950">{metric.value}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Pipeline by status</h2>
          {Object.keys(statusCounts).length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No applications recorded yet.</p>
          ) : (
            <dl className="mt-3 divide-y">
              {Object.entries(statusCounts).map(([status, count]) => (
                <div key={status} className="flex justify-between py-2 text-sm">
                  <dt className="text-slate-500">{status}</dt>
                  <dd className="font-medium text-slate-900">{count}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </div>
    </AppShell>
  );
}

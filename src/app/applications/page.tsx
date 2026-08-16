import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { getCurrentUser } from "@/lib/auth";
import { listBulkApplyRuns } from "@/lib/applications/bulk-apply";
import { listApplications } from "@/lib/applications/tracker";

export default async function ApplicationsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [applications, runs] = await Promise.all([listApplications(user.id), listBulkApplyRuns(user.id)]);

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">APPLICATION TRACKER</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Pipeline and bulk apply activity</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Each state change is stored as an application event. Prepared packages stay in APPLICATION_READY until you approve and submit them.
          </p>
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Recent bulk apply runs</h2>
          {runs.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No bulk apply runs yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {runs.map((run) => (
                <li key={run.id} className="rounded-xl border p-3">
                  <span className="font-medium text-slate-900">{run.status}</span> · {run.processedCount}/{run.requestedCount} processed · {run.submittedCount} submitted · {run.skippedCount} skipped · {run.failedCount} failed · threshold {run.minimumMatchScore}% · daily limit {run.dailyLimit}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Applications</h2>
          {applications.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No applications yet. Analyse a job and prepare an application from the jobs page.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {applications.map((application) => (
                <li key={application.id} className="rounded-xl border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">{application.job.title} — {application.job.companyName}</span>
                    <span className="text-xs font-semibold text-teal-700">{application.status}</span>
                  </div>
                  <p className="text-sm text-slate-600">
                    {application.job.location ?? application.job.countryCode ?? "Location not stated"} · updated {application.lastUpdatedAt.toISOString().slice(0, 16).replace("T", " ")}
                  </p>
                  <ul className="mt-2 text-xs text-slate-500">
                    {application.events.map((event) => (
                      <li key={event.id}>{event.occurredAt.toISOString().slice(0, 16).replace("T", " ")} · {event.type} · {event.previousStatus ?? "—"} → {event.status ?? "—"}</li>
                    ))}
                  </ul>
                  {application.job.applicationUrl && (
                    <a href={application.job.applicationUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-teal-700">Open employer application page</a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}

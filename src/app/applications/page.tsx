import { AppShell } from "@/components/app-shell";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPositionLocation, getOpenPositions } from "@/lib/candidate";
import { ArrowRight, CheckCircle2, CircleAlert } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<{ submitted?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [{ submitted }, positions, applications] = await Promise.all([
    searchParams,
    getOpenPositions(),
    db.application.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        status: true,
        submittedAt: true,
        lastUpdatedAt: true,
        earliestStartDate: true,
        job: { select: { id: true, title: true, companyName: true } },
      },
      orderBy: { lastUpdatedAt: "desc" },
    }),
  ]);

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">APPLICATIONS</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Apply with your candidate profile</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Select an open position to open the application form. Your saved candidate profile pre-fills the form, and every
            submission updates that profile for future applications.
          </p>
        </section>

        {submitted && (
          <p className="flex items-start gap-2 rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm leading-6 text-teal-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Your application was submitted and your candidate profile was updated.
          </p>
        )}

        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold text-slate-950">Open positions</h2>
          {positions.length === 0 ? (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                No open positions have been ingested yet. Add a permitted job source or submit a job URL from{" "}
                <Link href="/jobs" className="font-semibold underline">
                  Job intelligence
                </Link>{" "}
                and the position will appear here.
              </span>
            </div>
          ) : (
            <ul className="mt-4 divide-y">
              {positions.map((position) => (
                <li key={position.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{position.title}</p>
                    <p className="text-sm text-slate-600">
                      {position.companyName} · {formatPositionLocation(position)}
                      {position.employmentType ? ` · ${position.employmentType}` : ""}
                    </p>
                  </div>
                  <Link
                    href={`/apply/${position.id}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
                  >
                    Apply
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold text-slate-950">Your applications</h2>
          {applications.length === 0 ? (
            <p className="mt-3 text-sm leading-6 text-slate-600">You have not submitted an application yet.</p>
          ) : (
            <ul className="mt-4 divide-y">
              {applications.map((application) => (
                <li key={application.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{application.job.title}</p>
                    <p className="text-sm text-slate-600">
                      {application.job.companyName}
                      {application.submittedAt ? ` · submitted ${application.submittedAt.toISOString().slice(0, 10)}` : ""}
                      {application.earliestStartDate
                        ? ` · available from ${application.earliestStartDate.toISOString().slice(0, 10)}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{application.status}</span>
                    <Link href={`/apply/${application.job.id}`} className="text-sm font-semibold text-teal-700 underline">
                      Review
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}

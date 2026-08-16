import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

const stages = ["SCREENING", "ASSESSMENT", "INTERVIEW", "OFFER"] as const;

export default async function InterviewsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const applications = await db.application.findMany({
    where: { userId: user.id, status: { in: [...stages] } },
    include: {
      job: { select: { title: true, companyName: true, location: true } },
      events: { orderBy: { occurredAt: "desc" }, take: 3 },
    },
    orderBy: { lastUpdatedAt: "desc" },
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">INTERVIEWS</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Screening, assessment and interview stages</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Applications move into this view once their tracked status reaches screening or later. Every entry comes from a recorded application event.
          </p>
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          {applications.length === 0 ? (
            <p className="text-sm text-slate-600">No applications have reached a screening or interview stage yet.</p>
          ) : (
            <ul className="space-y-4">
              {applications.map((application) => (
                <li key={application.id} className="rounded-xl border p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-semibold text-slate-900">{application.job.title}</h2>
                      <p className="mt-1 text-sm text-slate-600">
                        {application.job.companyName ?? "Unknown company"}
                        {application.job.location ? ` · ${application.job.location}` : ""}
                      </p>
                    </div>
                    <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">{application.status}</span>
                  </div>
                  <ul className="mt-3 space-y-1 text-xs text-slate-500">
                    {application.events.map((event) => (
                      <li key={event.id}>
                        {event.occurredAt.toISOString().slice(0, 16).replace("T", " ")} · {event.type}
                        {event.status ? ` → ${event.status}` : ""}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}

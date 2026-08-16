import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AgentsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const runs = await db.agentRun.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 25,
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">AI AGENTS</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Agent run history</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Each run records its agent, task id, status, retries, timing and any error. Runs appear here only after an agent actually executes.
          </p>
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          {runs.length === 0 ? (
            <p className="text-sm text-slate-600">No agent runs recorded for your account yet.</p>
          ) : (
            <ul className="space-y-3">
              {runs.map((run) => (
                <li key={run.id} className="rounded-xl border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-semibold text-slate-900">{run.agent}</h2>
                      <p className="mt-1 text-xs text-slate-500">Task {run.taskId} · retries {run.retryCount}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{run.status}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Created {run.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                    {run.completedAt ? ` · completed ${run.completedAt.toISOString().slice(0, 16).replace("T", " ")}` : ""}
                  </p>
                  {run.error && <p className="mt-2 text-xs text-red-700">{run.error}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}

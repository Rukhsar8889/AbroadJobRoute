"use client";

import { useCallback, useEffect, useState } from "react";

import type { FeedJob } from "@/lib/discovery/feed";

type PlatformPlan = {
  platform: { id: string; name: string; category: string; sponsorshipSignal: boolean; remoteFriendly: boolean; notes: string };
  countryCode: string;
  searchUrl: string;
  relevance: number;
  reasons: string[];
};

type RunItem = { id: string; title: string; company: string; status: string; matchScore: number | null; detail: string | null; applicationUrl: string | null };
type Run = { id: string; status: string; requestedCount: number; processedCount: number; submittedCount: number; skippedCount: number; failedCount: number; dailyLimit: number; items: RunItem[] };

const HIGH_MATCH = 75;

function isHighRisk(job: FeedJob) {
  return job.authenticityStatus === "HIGH_RISK" || job.riskFlags.length > 0;
}

export function JobFeed({ jobs, plans }: { jobs: FeedJob[]; plans: PlatformPlan[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [run, setRun] = useState<Run>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const pollRun = useCallback(async (runId: string) => {
    const response = await fetch(`/api/applications/bulk-apply/${runId}`);
    if (!response.ok) return;
    const payload = (await response.json()) as { run: Run };
    setRun(payload.run);
  }, []);

  useEffect(() => {
    if (!run || run.status === "COMPLETED" || run.status === "COMPLETED_WITH_ERRORS" || run.status === "FAILED") return;
    const timer = setInterval(() => void pollRun(run.id), 2000);
    return () => clearInterval(timer);
  }, [run, pollRun]);

  const eligible = jobs.filter((job) => job.matchScore >= HIGH_MATCH && !isHighRisk(job));

  function toggle(jobId: string) {
    setSelected((current) => (current.includes(jobId) ? current.filter((id) => id !== jobId) : [...current, jobId]));
  }

  async function bulkApply() {
    setBusy(true);
    setError(undefined);
    try {
      const response = await fetch("/api/applications/bulk-apply", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jobIds: selected }),
      });
      const payload = (await response.json()) as { runId?: string; error?: string };
      if (!response.ok || !payload.runId) setError(payload.error ?? "Bulk apply could not be started.");
      else await pollRun(payload.runId);
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Matched sponsored &amp; remote jobs</h2>
            <p className="text-sm text-slate-600">{jobs.length} analysed job(s) · {eligible.length} above {HIGH_MATCH}% and cleared for automation.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setSelected(eligible.map((job) => job.jobId))} className="rounded-xl border px-4 py-2.5 text-sm font-semibold text-slate-700">
              Select all high matches (&gt;{HIGH_MATCH}%)
            </button>
            <button onClick={() => setSelected([])} className="rounded-xl border px-4 py-2.5 text-sm font-semibold text-slate-700">Clear</button>
            <button onClick={bulkApply} disabled={busy || selected.length === 0} className="rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              1-Click Bulk Apply ({selected.length})
            </button>
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <p className="mt-3 text-xs leading-5 text-slate-500">
          High-risk jobs are excluded from bulk automation until you review them manually. Applications are prepared with your country-tailored CV and cover letter, and are held for your approval before any submission.
        </p>
      </section>

      {run && (
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-950">
            Bulk apply progress — {run.processedCount}/{run.requestedCount} processed
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Status {run.status} · {run.submittedCount} submitted · {run.skippedCount} skipped · {run.failedCount} failed · daily limit {run.dailyLimit}
          </p>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            {run.items.map((item) => (
              <li key={item.id} className="rounded-xl border p-3">
                <span className="font-medium text-slate-900">{item.title}</span> — {item.company} · {item.status}
                {item.detail && <span className="block text-xs text-slate-500">{item.detail}</span>}
                {item.applicationUrl && (
                  <a href={item.applicationUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-teal-700">Open employer application page</a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-3">
        {jobs.length === 0 && (
          <p className="rounded-2xl border bg-white p-6 text-sm text-slate-600 shadow-sm">
            No analysed jobs yet. Add a job description on this page, or use a matched platform below to find sponsored and remote roles.
          </p>
        )}
        {jobs.map((job) => (
          <article key={job.jobId} className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={selected.includes(job.jobId)}
                onChange={() => toggle(job.jobId)}
                disabled={isHighRisk(job)}
                aria-label={`Select ${job.title}`}
                className="mt-1.5 h-4 w-4"
              />
              <div className="flex-1">
                <h3 className="text-base font-semibold text-slate-950">{job.title}</h3>
                <p className="text-sm text-slate-600">
                  {job.companyName}{job.location ? ` · ${job.location}` : ""} · {job.remoteType}{job.salary ? ` · ${job.salary}` : ""}
                </p>
                <p className="mt-2 text-sm text-slate-700">
                  Match {job.matchScore}% · Authenticity {job.authenticityScore ?? "—"} ({job.authenticityStatus ?? "UNKNOWN"}) · Sponsorship {job.sponsorshipStatus ?? "UNKNOWN"}
                  {job.sponsorshipConfidence !== null ? ` (${job.sponsorshipConfidence}% confidence)` : ""}
                </p>
                {job.sponsorshipEvidence.length > 0 && (
                  <ul className="mt-2 text-xs leading-5 text-slate-500">
                    {job.sponsorshipEvidence.slice(0, 3).map((evidence) => (
                      <li key={evidence}>Evidence: {evidence}</li>
                    ))}
                  </ul>
                )}
                {job.riskFlags.length > 0 && (
                  <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-950">Manual review required: {job.riskFlags.join(", ")}</p>
                )}
                <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold">
                  {(job.applicationUrl ?? job.canonicalUrl) && (
                    <a href={(job.applicationUrl ?? job.canonicalUrl) as string} target="_blank" rel="noreferrer" className="text-teal-700">Apply on company career page</a>
                  )}
                  {job.applicationStatus && <span className="text-slate-500">Tracker: {job.applicationStatus}</span>}
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-950">Matched platforms for your profile</h2>
        <p className="text-sm text-slate-600">Search links are built from your target countries, roles, remote preference, and sponsorship requirement.</p>
        <ul className="mt-4 space-y-3">
          {plans.map((plan) => (
            <li key={`${plan.platform.id}-${plan.countryCode}`} className="rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">{plan.platform.name} · {plan.countryCode}</span>
                <span className="text-xs text-slate-500">Relevance {plan.relevance}% · {plan.platform.category}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{plan.platform.notes}</p>
              <ul className="mt-1 text-xs text-slate-500">
                {plan.reasons.map((reason) => (
                  <li key={reason}>• {reason}</li>
                ))}
              </ul>
              <a href={plan.searchUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-teal-700">Open targeted search</a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

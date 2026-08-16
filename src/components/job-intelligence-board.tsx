"use client";

import { CircleAlert, Loader2, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { JobCard } from "@/components/job-card";
import { buildJobIntelligenceQueryString } from "@/lib/jobs/filters";
import { PLATFORM_NAMES, type JobIntelligenceResponse, type PlatformName } from "@/lib/jobs/types";

type FilterState = {
  country: string;
  is_remote: "" | "true" | "false";
  sponsorship: "" | "true" | "false";
  platform: "" | PlatformName;
  min_ats_score: string;
};

const EMPTY_FILTERS: FilterState = { country: "", is_remote: "", sponsorship: "", platform: "", min_ats_score: "" };
const PAGE_SIZE = 12;

export function JobIntelligenceBoard({ demo = false }: { demo?: boolean }) {
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<JobIntelligenceResponse>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    const query = buildJobIntelligenceQueryString({
      page,
      limit: PAGE_SIZE,
      country: filters.country.trim() || undefined,
      is_remote: filters.is_remote === "" ? undefined : filters.is_remote === "true",
      sponsorship: filters.sponsorship === "" ? undefined : filters.sponsorship === "true",
      platform: filters.platform || undefined,
      min_ats_score: filters.min_ats_score === "" ? undefined : Number(filters.min_ats_score),
      demo: demo || undefined,
    });

    try {
      const response = await fetch(`/api/jobs/intelligence?${query}`);
      const payload = (await response.json()) as JobIntelligenceResponse & { error?: string };
      if (!response.ok) {
        setResult(undefined);
        setError(payload.error ?? "Job intelligence could not be loaded.");
        return;
      }
      setResult(payload);
    } catch {
      setResult(undefined);
      setError("Unable to reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  }, [demo, filters, page]);

  useEffect(() => {
    void load();
  }, [load]);

  function update<Field extends keyof FilterState>(field: Field, value: FilterState[Field]) {
    setPage(1);
    setFilters((current) => ({ ...current, [field]: value }));
  }

  const jobs = result?.data ?? [];

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border bg-white p-5 shadow-sm" aria-label="Job filters">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-sm font-medium text-slate-700">
            Country
            <input
              value={filters.country}
              onChange={(event) => update("country", event.target.value)}
              placeholder="e.g. AE or United Kingdom"
              className="mt-1 block w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-600"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Work model
            <select
              value={filters.is_remote}
              onChange={(event) => update("is_remote", event.target.value as FilterState["is_remote"])}
              className="mt-1 block w-full rounded-xl border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="">Any</option>
              <option value="true">Remote only</option>
              <option value="false">Onsite / hybrid</option>
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Sponsorship
            <select
              value={filters.sponsorship}
              onChange={(event) => update("sponsorship", event.target.value as FilterState["sponsorship"])}
              className="mt-1 block w-full rounded-xl border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="">Any</option>
              <option value="true">Sponsorship available</option>
              <option value="false">No sponsorship evidence</option>
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Platform
            <select
              value={filters.platform}
              onChange={(event) => update("platform", event.target.value as FilterState["platform"])}
              className="mt-1 block w-full rounded-xl border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="">All platforms</option>
              {PLATFORM_NAMES.map((platform) => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Minimum ATS match
            <input
              type="number"
              min={0}
              max={100}
              value={filters.min_ats_score}
              onChange={(event) => update("min_ats_score", event.target.value)}
              placeholder="0-100"
              className="mt-1 block w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-600"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setPage(1);
              setFilters(EMPTY_FILTERS);
            }}
            className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> Reset filters
          </button>
          {result && (
            <p className="text-sm text-slate-500" aria-live="polite">
              {result.pagination.total} job{result.pagination.total === 1 ? "" : "s"} matched
              {result.ats.source === "not_available" && " · ATS scores need candidate skills in your profile"}
            </p>
          )}
        </div>
      </section>

      {result?.is_demo_data && (
        <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Demo fixtures are being displayed for layout verification. These are not real job posts.
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </p>
      )}

      {loading && (
        <p className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading job intelligence…
        </p>
      )}

      {!loading && !error && jobs.length === 0 && (
        <p className="rounded-2xl border bg-white p-6 text-sm leading-6 text-slate-600">
          No synced jobs match these filters. Job intelligence appears here once a permitted source has actually
          synced, or after you submit a job URL.
        </p>
      )}

      {jobs.length > 0 && (
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => (
            <li key={job.id} className="h-full">
              <JobCard job={job} />
            </li>
          ))}
        </ul>
      )}

      {result && result.pagination.total_pages > 1 && (
        <nav className="flex items-center justify-between gap-3" aria-label="Pagination">
          <button
            type="button"
            disabled={!result.pagination.has_previous || loading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="rounded-xl border px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">
            Page {result.pagination.page} of {result.pagination.total_pages}
          </span>
          <button
            type="button"
            disabled={!result.pagination.has_next || loading}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-xl border px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}

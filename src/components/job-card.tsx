"use client";

import { formatDistanceToNowStrict } from "date-fns";
import { Building2, CalendarClock, ExternalLink, MapPin, ShieldCheck, ShieldOff } from "lucide-react";
import { useState } from "react";
import { JobSkillTags } from "@/components/job-skill-tags";
import { atsTier } from "@/lib/jobs/ats";
import type { JobPost } from "@/lib/jobs/types";

const ATS_STYLES = {
  strong: { stroke: "stroke-emerald-500", text: "text-emerald-700", label: "Strong match" },
  moderate: { stroke: "stroke-amber-500", text: "text-amber-700", label: "Partial match" },
  low: { stroke: "stroke-red-500", text: "text-red-700", label: "Low match" },
} as const;

function postedLabel(datePosted: string | null): string {
  if (!datePosted) return "Posting date not provided by source";
  return `Posted ${formatDistanceToNowStrict(new Date(datePosted), { addSuffix: true })}`;
}

function workModelLabel(job: JobPost): string {
  const place = [job.location.city, job.location.country].filter(Boolean).join(", ");
  if (job.work_type === "Remote") return `Remote (${job.employment_type})`;
  if (job.work_type === "Unspecified") return place ? `Work model unspecified (${place})` : "Work model unspecified";
  return place ? `${job.work_type} (${place})` : job.work_type;
}

function CompanyLogo({ job }: { job: JobPost }) {
  const [failed, setFailed] = useState(false);
  const initials = job.company_name.slice(0, 2).toUpperCase();

  if (!job.company_logo_url || failed) {
    return (
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-xs font-semibold text-slate-600">
        {initials || <Building2 className="h-4 w-4" aria-hidden />}
      </span>
    );
  }

  return (
    // Plain img: logos come from arbitrary company domains, so they are not optimized.
    <img
      src={job.company_logo_url}
      alt={`${job.company_name} logo`}
      width={40}
      height={40}
      onError={() => setFailed(true)}
      className="h-10 w-10 shrink-0 rounded-xl border object-contain p-1"
    />
  );
}

function AtsIndicator({ score, tier }: { score: number; tier: keyof typeof ATS_STYLES }) {
  const style = ATS_STYLES[tier];
  const circumference = 2 * Math.PI * 20;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;

  return (
    <div className="flex items-center gap-3 rounded-xl border bg-slate-50/70 px-3 py-2.5">
      <svg viewBox="0 0 48 48" className="h-12 w-12 -rotate-90" role="img" aria-label={`${score}% ATS match`}>
        <circle cx="24" cy="24" r="20" className="fill-none stroke-slate-200" strokeWidth="5" />
        <circle
          cx="24"
          cy="24"
          r="20"
          className={`fill-none ${style.stroke} transition-[stroke-dashoffset] duration-500`}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div>
        <p className={`text-sm font-semibold ${style.text}`}>{score}% ATS Match</p>
        <p className="text-xs text-slate-500">{style.label}</p>
      </div>
    </div>
  );
}

export function JobCard({ job }: { job: JobPost }) {
  const tier = atsTier(job.ats_match_score);

  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl border bg-white p-5 shadow-sm transition hover:border-teal-300 hover:shadow-md">
      <header className="space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <CompanyLogo job={job} />
            <p className="truncate text-sm font-medium text-slate-700">{job.company_name}</p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
              job.is_currently_hiring ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
            }`}
          >
            {job.is_currently_hiring ? "Hiring" : "Closed"}
          </span>
        </div>
        <h3 className="text-lg font-semibold leading-6 text-slate-950">{job.designation}</h3>
        <p className="flex items-center gap-1.5 text-xs text-slate-500">
          <CalendarClock className="h-3.5 w-3.5" aria-hidden />
          {postedLabel(job.date_posted)}
        </p>
      </header>

      <div className="space-y-3">
        <JobSkillTags skills={job.required_skills} />
        <div className="flex flex-wrap gap-1.5 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/5 px-2 py-1 text-slate-700">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            {workModelLabel(job)}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 ${
              job.sponsorship_available ? "bg-teal-50 text-teal-800" : "bg-slate-100 text-slate-600"
            }`}
          >
            {job.sponsorship_available ? <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> : <ShieldOff className="h-3.5 w-3.5" aria-hidden />}
            {job.sponsorship_available ? "Sponsorship Available" : "No Sponsorship"}
          </span>
        </div>
        <AtsIndicator score={job.ats_match_score} tier={tier} />
      </div>

      <footer className="mt-auto space-y-3 border-t pt-4">
        <p className="text-xs text-slate-500">
          Source:{" "}
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700">{job.platform_name}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {job.platform_job_url && (
            <a
              href={job.platform_job_url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              View on {job.platform_name}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
          {job.company_job_page_url && (
            <a
              href={job.company_job_page_url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2"
            >
              Apply via Company
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
        </div>
      </footer>
    </article>
  );
}

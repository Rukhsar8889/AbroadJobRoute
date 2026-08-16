"use client";

import { BarChart3, BriefcaseBusiness, CheckCircle2, Clock3, Sparkles } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { DashboardCard, JobMatchCard } from "@/components/dashboard-card";
import { PreferencesForm, ProfileQuickForm, RecordQuickForm, SkillsForm } from "@/components/dashboard-forms";
import type { DashboardMatch, DashboardSummary } from "@/lib/dashboard";

const priorities = [
  { id: "all", label: "All" },
  { id: "matched", label: "Matched" },
  { id: "review", label: "Review" },
  { id: "urgent", label: "Urgent" },
] as const;

function Tile({ icon, label, value, hint }: { icon: ReactNode; label: string; value: string; hint: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-slate-600">
        {icon} <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="mt-3 text-2xl font-semibold text-slate-950">{value}</p>
      <p className="mt-1 text-xs text-teal-700">{hint}</p>
    </div>
  );
}

export function DashboardOverview({ summary, matches }: { summary: DashboardSummary; matches: DashboardMatch[] }) {
  const [focus, setFocus] = useState<(typeof priorities)[number]["id"]>("all");

  const visibleMatches = useMemo(() => {
    if (focus === "all") return matches;
    return matches.filter((entry) => entry.focus === focus);
  }, [focus, matches]);

  const applicationPipelineDetails = [
    { label: "Applications", value: `${summary.totalApplications}` },
    { label: "Saved jobs", value: `${summary.totalSavedJobs}` },
    { label: "Matches", value: `${summary.totalMatches}` },
  ];

  const checklistDetails = summary.checklist.map((item) => ({ label: item.label, value: item.complete ? "Complete" : "Missing" }));

  const recentActionsDetails = [
    { label: "Profile completion", value: `${summary.profileCompletion}%` },
    { label: "Target countries", value: summary.countries.length ? summary.countries.join(", ") : "Not set" },
    { label: "Target roles", value: summary.targetRoles.length ? summary.targetRoles.join(", ") : "Not set" },
  ];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <DashboardCard
          title="Open matches"
          value={String(summary.totalMatches)}
          detail="available for review"
          details={applicationPipelineDetails}
          formTitle="Job preferences used for matching"
          form={<PreferencesForm initial={summary.preferenceValues} />}
        />
        <DashboardCard
          title="Applications"
          value={String(summary.totalApplications)}
          detail="tracking across stages"
          details={applicationPipelineDetails}
          formTitle="Application limits and targets"
          form={<PreferencesForm initial={summary.preferenceValues} />}
        />
        <DashboardCard
          title="Documents"
          value={String(summary.totalCVs)}
          detail="country-tailored CVs prepared"
          details={[{ label: "Work experience entries", value: String(summary.totalExperience) }, { label: "Education entries", value: String(summary.totalEducation) }]}
          formTitle="Add education used by CV generation"
          form={<RecordQuickForm type="education" />}
        />
      </section>

      <section className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">CANDIDATE WORKSPACE</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-950">Review your current momentum</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {priorities.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFocus(item.id)}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${focus === item.id ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <DashboardCard
            title="Profile completion"
            details={checklistDetails}
            formTitle="Complete your profile"
            form={<ProfileQuickForm initial={summary.profileValues} />}
          >
            <Tile icon={<Sparkles className="h-4 w-4 text-teal-700" />} label="Profile completion" value={`${summary.profileCompletion}%`} hint="Click to complete" />
          </DashboardCard>
          <DashboardCard
            title="Skills"
            details={[{ label: "Skills on profile", value: String(summary.skills.length) }, { label: "Saved roles", value: String(summary.totalSavedJobs) }]}
            formTitle="Add a skill"
            form={<SkillsForm skills={summary.skills} />}
          >
            <Tile icon={<BriefcaseBusiness className="h-4 w-4 text-teal-700" />} label="Skills" value={String(summary.skills.length)} hint="Click to add" />
          </DashboardCard>
          <DashboardCard
            title="Work experience"
            details={[{ label: "Experience entries", value: String(summary.totalExperience) }, { label: "In review", value: String(summary.applicationStatusCounts.SCREENING ?? 0) }]}
            formTitle="Add work experience"
            form={<RecordQuickForm type="experience" />}
          >
            <Tile icon={<Clock3 className="h-4 w-4 text-teal-700" />} label="Work experience" value={String(summary.totalExperience)} hint="Click to add" />
          </DashboardCard>
          <DashboardCard
            title="Education"
            details={[{ label: "Education entries", value: String(summary.totalEducation) }, { label: "Ready for submission", value: String(summary.applicationStatusCounts.APPLICATION_READY ?? 0) }]}
            formTitle="Add education"
            form={<RecordQuickForm type="education" />}
          >
            <Tile icon={<CheckCircle2 className="h-4 w-4 text-teal-700" />} label="Education" value={String(summary.totalEducation)} hint="Click to add" />
          </DashboardCard>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {visibleMatches.map((match) => (
          <JobMatchCard
            key={`${match.title}-${match.company}`}
            title={match.title}
            company={match.company}
            location={match.location}
            score={match.score}
            details={match.details}
          />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <DashboardCard title="Application pipeline" details={applicationPipelineDetails} formTitle="Complete your profile" form={<ProfileQuickForm initial={summary.profileValues} />}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-900">Application pipeline</h3>
              <p className="mt-1 text-sm text-slate-600">Keep a clear view of where each opportunity stands.</p>
            </div>
            <span className="rounded-full bg-teal-50 px-2.5 py-1 text-sm font-semibold text-teal-800">On track</span>
          </div>
        </DashboardCard>

        <DashboardCard title="Recent actions" details={recentActionsDetails} formTitle="Update your job preferences" form={<PreferencesForm initial={summary.preferenceValues} />}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-900">Recent actions</h3>
              <p className="mt-1 text-sm text-slate-600">The workspace stays in sync with your latest profile edits.</p>
            </div>
            <BarChart3 className="h-5 w-5 text-teal-700" aria-hidden="true" />
          </div>
        </DashboardCard>
      </section>
    </div>
  );
}

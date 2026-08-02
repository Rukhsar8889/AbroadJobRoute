"use client";

import { BarChart3, BriefcaseBusiness, CheckCircle2, Clock3, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { DashboardCard, JobMatchCard } from "@/components/dashboard-card";

type DashboardDetail = { label: string; value: string };
type MatchRecord = {
  title: string;
  company: string;
  location: string;
  score: number;
  focus: "matched" | "review" | "urgent";
  details: ReadonlyArray<DashboardDetail>;
};

const priorities = [
  { id: "all", label: "All" },
  { id: "matched", label: "Matched" },
  { id: "review", label: "Review" },
  { id: "urgent", label: "Urgent" },
] as const;

const matches: MatchRecord[] = [
  { title: "Senior Product Designer", company: "Northstar Health", location: "Remote · UK", score: 91, focus: "matched", details: [{ label: "Role fit", value: "Strong" }, { label: "Visa note", value: "Needs review" }] },
  { title: "Growth Marketing Lead", company: "Aster Labs", location: "London", score: 84, focus: "review", details: [{ label: "Role fit", value: "Good" }, { label: "Salary", value: "£74k" }] },
  { title: "Data Platform Engineer", company: "Nimbus Cloud", location: "Remote · EU", score: 89, focus: "urgent", details: [{ label: "Role fit", value: "Strong" }, { label: "Deadline", value: "48h" }] },
];

export function DashboardOverview() {
  const [focus, setFocus] = useState<(typeof priorities)[number]["id"]>("all");

  const visibleMatches = useMemo<MatchRecord[]>(() => {
    if (focus === "all") return matches;
    return matches.filter((entry) => entry.focus === focus);
  }, [focus]);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <DashboardCard title="Open matches" value="03" detail="ready to review" details={[{ label: "Status", value: "High-confidence" }, { label: "Next action", value: "Check technical fit" }]} />
        <DashboardCard title="Applications" value="08" detail="tracking across stages" details={[{ label: "In progress", value: "04" }, { label: "Needs review", value: "02" }]} />
        <DashboardCard title="Documents" value="02" detail="country-tailored CVs prepared" details={[{ label: "Master CV", value: "Ready" }, { label: "Tailored CV", value: "Drafted" }]} />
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
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-600"><Sparkles className="h-4 w-4 text-teal-700" /> <span className="text-sm font-medium">CV Match</span></div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">92%</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-600"><BriefcaseBusiness className="h-4 w-4 text-teal-700" /> <span className="text-sm font-medium">Saved roles</span></div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">11</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-600"><Clock3 className="h-4 w-4 text-teal-700" /> <span className="text-sm font-medium">In review</span></div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">04</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-600"><CheckCircle2 className="h-4 w-4 text-teal-700" /> <span className="text-sm font-medium">Ready for submission</span></div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">02</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {visibleMatches.map((match) => (
          <JobMatchCard
            key={match.title}
            title={match.title}
            company={match.company}
            location={match.location}
            score={match.score}
            details={match.details}
          />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <DashboardCard
          title="Application pipeline"
          details={[
            { label: "Screening", value: "2 active" },
            { label: "Assessment", value: "1 scheduled" },
            { label: "Interviews", value: "1 next week" },
          ]}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-900">Application pipeline</h3>
              <p className="mt-1 text-sm text-slate-600">Keep a clear view of where each opportunity stands.</p>
            </div>
            <span className="rounded-full bg-teal-50 px-2.5 py-1 text-sm font-semibold text-teal-800">On track</span>
          </div>
        </DashboardCard>

        <DashboardCard
          title="Recent actions"
          details={[
            { label: "CV update", value: "Synced 2 hours ago" },
            { label: "Saved roles", value: "3 new matches" },
            { label: "Country rules", value: "Updated for UK" },
          ]}
        >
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

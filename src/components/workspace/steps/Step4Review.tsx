"use client";

import { countryLabel, workModelLabel, type WorkspaceSetupDraft } from "@/lib/workspace-types";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-slate-100 py-2.5 last:border-b-0 sm:flex-row sm:items-baseline sm:gap-4">
      <dt className="w-52 shrink-0 text-xs font-semibold tracking-wide text-slate-500">{label.toUpperCase()}</dt>
      <dd className="text-sm text-slate-900">{value || <span className="text-slate-400">Not provided</span>}</dd>
    </div>
  );
}

export function Step4Review({ draft }: { draft: WorkspaceSetupDraft }) {
  const { profile, preferences, agentSettings, cv } = draft;
  const salary =
    preferences.salaryMin || preferences.salaryMax
      ? `${preferences.currency || ""} ${preferences.salaryMin || "—"} – ${preferences.salaryMax || "—"}`.trim()
      : "";
  const enabledAgents = [
    agentSettings.autoGenerateCoverLetter ? "Cover letter drafting" : null,
    agentSettings.extractRequirements ? "Job requirement extraction" : null,
    agentSettings.highlightExperienceGaps ? "Experience gap highlighting" : null,
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-slate-950">Review and activate</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          This is exactly what will be stored on your account. Nothing else is inferred or submitted for you.
        </p>
      </div>

      <dl className="rounded-2xl border bg-white p-5">
        <Row label="Full name" value={profile.name} />
        <Row label="Current role" value={profile.currentRole} />
        <Row label="Email" value={profile.email} />
        <Row label="Years of experience" value={profile.experienceYears} />
        <Row label="Primary skills" value={profile.skills.join(", ")} />
        <Row label="Master CV" value={cv ? cv.fileName : ""} />
        <Row label="Target job titles" value={preferences.jobTitles.join(", ")} />
        <Row label="Target countries" value={preferences.countries.map(countryLabel).join(", ")} />
        <Row label="Work model" value={preferences.workModel.map(workModelLabel).join(", ")} />
        <Row label="Expected salary" value={salary} />
        <Row label="Agent capabilities" value={enabledAgents.join(", ")} />
      </dl>
    </div>
  );
}

"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import type { AgentSettings } from "@/lib/workspace-types";

const CAPABILITIES: ReadonlyArray<{ key: keyof AgentSettings; title: string; description: string }> = [
  {
    key: "autoGenerateCoverLetter",
    title: "Auto-generate tailored cover letters",
    description: "Draft a country-specific cover letter for each prepared application, always awaiting your review.",
  },
  {
    key: "extractRequirements",
    title: "Extract key requirements from target job URLs",
    description: "Normalise responsibilities, skills, and sponsorship signals from job pages you submit.",
  },
  {
    key: "highlightExperienceGaps",
    title: "Highlight experience gaps automatically",
    description: "Compare your verified history against each role and list gaps instead of inventing experience.",
  },
];

const SERVICE_LABELS: Record<string, string> = {
  database: "Database",
  redis: "Redis",
  ollama: "Ollama (local AI)",
};

export function Step3AgentConfig({
  values,
  onChange,
}: {
  values: AgentSettings;
  onChange: (values: AgentSettings) => void;
}) {
  const { workspace, loading } = useWorkspace();

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-slate-950">System and agent configuration</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Choose what the agents may prepare for you. Submissions always require your explicit approval.
        </p>
      </div>

      <ul className="space-y-3">
        {CAPABILITIES.map((capability) => (
          <li key={capability.key} className="rounded-2xl border bg-white p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={values[capability.key]}
                onChange={(event) => onChange({ ...values, [capability.key]: event.target.checked })}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <span>
                <span className="block text-sm font-semibold text-slate-900">{capability.title}</span>
                <span className="mt-1 block text-sm leading-6 text-slate-600">{capability.description}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      <div className="rounded-2xl border bg-slate-50 p-4">
        <p className="text-xs font-semibold tracking-wide text-slate-500">INTEGRATION STATUS</p>
        <ul className="mt-3 space-y-2">
          {Object.entries(workspace?.services ?? { database: "not_configured", redis: "not_configured" }).map(
            ([service, status]) => (
              <li key={service} className="flex items-center gap-2 text-sm">
                {status === "configured" ? (
                  <CircleCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                ) : (
                  <CircleAlert className="h-4 w-4 text-amber-600" aria-hidden="true" />
                )}
                <span className="font-medium text-slate-800">{SERVICE_LABELS[service] ?? service}:</span>
                <span className={status === "configured" ? "text-teal-800" : "text-amber-800"}>
                  {loading ? "checking…" : status === "configured" ? "connected" : "not configured"}
                </span>
              </li>
            ),
          )}
        </ul>
        <p className="mt-3 text-xs leading-5 text-slate-500">
          Capabilities that need an unconfigured service stay switched off in the agent center until it connects.
        </p>
      </div>
    </div>
  );
}

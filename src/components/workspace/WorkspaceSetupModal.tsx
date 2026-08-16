"use client";

import { ArrowLeft, ArrowRight, Check, LoaderCircle, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/toast-provider";
import { Step1Profile } from "@/components/workspace/steps/Step1Profile";
import { Step2Preferences } from "@/components/workspace/steps/Step2Preferences";
import { Step3AgentConfig } from "@/components/workspace/steps/Step3AgentConfig";
import { Step4Review } from "@/components/workspace/steps/Step4Review";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import {
  EMPTY_WORKSPACE_DRAFT,
  type WorkspaceSetupDraft,
  type WorkspaceState,
} from "@/lib/workspace-types";

export const DRAFT_STORAGE_KEY = "workspace_setup_draft";

const STEPS = [
  { title: "Master CV & profile", short: "Profile" },
  { title: "Target preferences", short: "Preferences" },
  { title: "Agent configuration", short: "Agents" },
  { title: "Review & activate", short: "Review" },
] as const;

function readDraft(): WorkspaceSetupDraft | null {
  try {
    const stored = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as Partial<WorkspaceSetupDraft>;
    if (!parsed.profile || !parsed.preferences || !parsed.agentSettings) return null;
    return {
      profile: { ...EMPTY_WORKSPACE_DRAFT.profile, ...parsed.profile },
      preferences: { ...EMPTY_WORKSPACE_DRAFT.preferences, ...parsed.preferences },
      agentSettings: { ...EMPTY_WORKSPACE_DRAFT.agentSettings, ...parsed.agentSettings },
      cv: parsed.cv ?? null,
    };
  } catch {
    return null;
  }
}

export function WorkspaceSetupModal({
  mode,
  initialValues,
  onClose,
}: {
  mode: "setup" | "edit";
  initialValues: WorkspaceSetupDraft;
  onClose: () => void;
}) {
  const { setWorkspace, refresh } = useWorkspace();
  const { showToast } = useToast();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<WorkspaceSetupDraft>(initialValues);
  const [manualEntry, setManualEntry] = useState(mode === "edit");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();
  const [restoredDraft, setRestoredDraft] = useState(false);

  useEffect(() => {
    const stored = readDraft();
    if (stored) {
      setDraft(stored);
      setRestoredDraft(true);
      setManualEntry(true);
    }
  }, []);

  const persistDraft = useCallback((value: WorkspaceSetupDraft) => {
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(value));
    } catch {
      // Storage may be unavailable in private browsing; the wizard still works in memory.
    }
  }, []);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  function goToStep(next: number) {
    persistDraft(draft);
    setError(undefined);
    setStep(Math.min(Math.max(next, 0), STEPS.length - 1));
  }

  function validateStep(current: number) {
    if (current === 0 && draft.profile.name.trim().length < 2) return "Enter your full name before continuing.";
    if (current === 1) {
      if (!draft.preferences.jobTitles.length) return "Add at least one target job title.";
      if (!draft.preferences.countries.length) return "Select at least one target country.";
      if ((draft.preferences.salaryMin || draft.preferences.salaryMax) && !draft.preferences.currency) {
        return "Select a currency for the expected salary.";
      }
      if (
        draft.preferences.salaryMin &&
        draft.preferences.salaryMax &&
        Number(draft.preferences.salaryMax) < Number(draft.preferences.salaryMin)
      ) {
        return "The maximum salary must be greater than the minimum salary.";
      }
    }
    return null;
  }

  function next() {
    const message = validateStep(step);
    if (message) {
      setError(message);
      return;
    }
    goToStep(step + 1);
  }

  async function handleSubmit() {
    for (let index = 0; index < STEPS.length; index += 1) {
      const message = validateStep(index);
      if (message) {
        setError(message);
        setStep(index);
        return;
      }
    }

    setSubmitting(true);
    setError(undefined);
    try {
      const response = await fetch("/api/workspace/setup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          profile: {
            name: draft.profile.name.trim(),
            currentRole: draft.profile.currentRole.trim(),
            skills: draft.profile.skills,
            experienceYears: draft.profile.experienceYears ? Number(draft.profile.experienceYears) : null,
          },
          preferences: {
            jobTitles: draft.preferences.jobTitles,
            countries: draft.preferences.countries,
            workModel: draft.preferences.workModel,
            salaryMin: draft.preferences.salaryMin ? Number(draft.preferences.salaryMin) : null,
            salaryMax: draft.preferences.salaryMax ? Number(draft.preferences.salaryMax) : null,
            currency: draft.preferences.currency || null,
          },
          agentSettings: draft.agentSettings,
          cv: draft.cv,
        }),
      });

      const text = await response.text();
      const result = text ? (JSON.parse(text) as WorkspaceState & { error?: string }) : null;

      if (!response.ok || !result) {
        setError(result?.error ?? "Unable to activate your workspace. Try again.");
        return;
      }

      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Nothing to clear when storage is unavailable.
      }
      setWorkspace(result);
      void refresh();
      showToast("Workspace setup completed successfully!");
      onClose();
    } catch {
      setError("Unable to reach the server. Your workspace was not activated.");
    } finally {
      setSubmitting(false);
    }
  }

  function update<K extends keyof WorkspaceSetupDraft>(key: K, value: WorkspaceSetupDraft[K]) {
    setDraft((current) => {
      const updated = { ...current, [key]: value };
      persistDraft(updated);
      return updated;
    });
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="workspace-setup-title"
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-panel sm:rounded-3xl"
      >
        <header className="border-b px-5 py-4 sm:px-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wide text-teal-700">
                {mode === "edit" ? "EDIT WORKSPACE SETTINGS" : "CAREER WORKSPACE SETUP"}
              </p>
              <h2 id="workspace-setup-title" className="mt-1 text-xl font-semibold text-slate-950">
                {STEPS[step].title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <span className="sr-only">Close setup</span>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <ol className="mt-4 flex items-center gap-2">
            {STEPS.map((item, index) => (
              <li key={item.short} className="flex flex-1 items-center gap-2">
                <button
                  type="button"
                  onClick={() => index < step && goToStep(index)}
                  disabled={index > step}
                  aria-current={index === step ? "step" : undefined}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition ${
                    index < step
                      ? "bg-teal-700 text-white"
                      : index === step
                        ? "bg-teal-100 text-teal-900 ring-2 ring-teal-500"
                        : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {index < step ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
                </button>
                <span className={`hidden text-xs font-medium sm:block ${index === step ? "text-slate-900" : "text-slate-500"}`}>
                  {item.short}
                </span>
                {index < STEPS.length - 1 && <span className={`h-0.5 flex-1 rounded ${index < step ? "bg-teal-600" : "bg-slate-200"}`} />}
              </li>
            ))}
          </ol>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          {restoredDraft && step === 0 && (
            <p className="mb-4 rounded-xl border border-teal-100 bg-teal-50/70 p-3 text-sm text-teal-900">
              Unsaved setup answers from your last visit were restored.
            </p>
          )}

          {step === 0 && (
            <Step1Profile
              values={draft.profile}
              onChange={(value) => update("profile", value)}
              cv={draft.cv}
              onCvChange={(value) => update("cv", value)}
              manual={manualEntry}
              onManualChange={setManualEntry}
            />
          )}
          {step === 1 && <Step2Preferences values={draft.preferences} onChange={(value) => update("preferences", value)} />}
          {step === 2 && <Step3AgentConfig values={draft.agentSettings} onChange={(value) => update("agentSettings", value)} />}
          {step === 3 && <Step4Review draft={draft} />}

          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t bg-slate-50 px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={() => (step === 0 ? onClose() : goToStep(step - 1))}
            className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {step === 0 ? "Cancel" : "Back"}
          </button>
          <p className="hidden text-xs text-slate-500 sm:block">Step {step + 1} of {STEPS.length}</p>
          {step === STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {submitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? "Activating…" : "Activate Career Workspace"}
            </button>
          ) : (
            <button
              type="button"
              onClick={next}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}

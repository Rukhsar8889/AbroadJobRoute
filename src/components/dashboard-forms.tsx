"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { PreferenceValues, ProfileQuickValues } from "@/lib/dashboard";

type Feedback = { message?: string; error?: string };

function useSaver() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>({});

  async function send(url: string, method: "POST" | "PATCH" | "DELETE", payload?: unknown) {
    setSaving(true);
    setFeedback({});
    try {
      const response = await fetch(url, {
        method,
        headers: payload ? { "content-type": "application/json" } : undefined,
        body: payload ? JSON.stringify(payload) : undefined,
      });
      const text = await response.text();
      const result = (text ? JSON.parse(text) : {}) as Feedback;
      if (!response.ok) {
        setFeedback({ error: result.error ?? `Could not save (server error ${response.status}).` });
        return false;
      }
      setFeedback({ message: result.message ?? "Saved." });
      router.refresh();
      return true;
    } catch {
      setFeedback({ error: "Could not reach the server. Check your connection and try again." });
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { saving, feedback, send };
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      {children}
    </label>
  );
}

const inputClass = "mt-1 block w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-600";

function Status({ saving, feedback, action }: { saving: boolean; feedback: Feedback; action: string }) {
  return (
    <div className="mt-4 flex items-center gap-3">
      <button disabled={saving} className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
        {saving ? "Saving…" : action}
      </button>
      {feedback.message && <p className="text-sm text-teal-700">{feedback.message}</p>}
      {feedback.error && (
        <p role="alert" className="text-sm text-red-700">
          {feedback.error}
        </p>
      )}
    </div>
  );
}

export function ProfileQuickForm({ initial }: { initial: ProfileQuickValues }) {
  const [values, setValues] = useState(initial);
  const { saving, feedback, send } = useSaver();
  const fields: ReadonlyArray<[keyof ProfileQuickValues, string]> = [
    ["name", "Full name"],
    ["professionalTitle", "Professional title"],
    ["phone", "Phone"],
    ["location", "Location"],
    ["countryCode", "Country code"],
    ["city", "City"],
  ];

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        await send("/api/profile", "PATCH", values);
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map(([field, label]) => (
          <Field key={field} label={label}>
            <input
              value={values[field]}
              onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))}
              required={field === "name"}
              className={inputClass}
            />
          </Field>
        ))}
        <div className="sm:col-span-2">
          <Field label="Professional summary">
            <textarea
              value={values.summary}
              onChange={(event) => setValues((current) => ({ ...current, summary: event.target.value }))}
              rows={4}
              className={inputClass}
            />
          </Field>
        </div>
      </div>
      <Status saving={saving} feedback={feedback} action="Save profile" />
    </form>
  );
}

export function PreferencesForm({ initial }: { initial: PreferenceValues }) {
  const [values, setValues] = useState(initial);
  const { saving, feedback, send } = useSaver();

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        await send("/api/profile/preferences", "PATCH", values);
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Target countries (comma separated)">
            <input
              value={values.targetCountries}
              onChange={(event) => setValues((current) => ({ ...current, targetCountries: event.target.value }))}
              placeholder="GB, DE, AE"
              className={inputClass}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Target roles (comma separated)">
            <input
              value={values.targetRoles}
              onChange={(event) => setValues((current) => ({ ...current, targetRoles: event.target.value }))}
              placeholder="Backend Engineer, Platform Engineer"
              className={inputClass}
            />
          </Field>
        </div>
        <Field label="Remote preference">
          <select
            value={values.remotePreference}
            onChange={(event) => setValues((current) => ({ ...current, remotePreference: event.target.value }))}
            className={inputClass}
          >
            <option value="">No preference</option>
            <option value="REMOTE">Remote</option>
            <option value="HYBRID">Hybrid</option>
            <option value="ONSITE">On site</option>
          </select>
        </Field>
        <Field label="Applications per day limit">
          <input
            type="number"
            min={1}
            max={50}
            value={values.maximumApplicationsPerDay}
            onChange={(event) => setValues((current) => ({ ...current, maximumApplicationsPerDay: event.target.value }))}
            className={inputClass}
          />
        </Field>
        <Field label="Minimum salary">
          <input
            type="number"
            min={0}
            value={values.minimumSalary}
            onChange={(event) => setValues((current) => ({ ...current, minimumSalary: event.target.value }))}
            className={inputClass}
          />
        </Field>
        <Field label="Salary currency">
          <input
            value={values.salaryCurrency}
            onChange={(event) => setValues((current) => ({ ...current, salaryCurrency: event.target.value }))}
            placeholder="GBP"
            className={inputClass}
          />
        </Field>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={values.sponsorshipRequired}
            onChange={(event) => setValues((current) => ({ ...current, sponsorshipRequired: event.target.checked }))}
          />
          I need visa sponsorship
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={values.relocationPreference}
            onChange={(event) => setValues((current) => ({ ...current, relocationPreference: event.target.checked }))}
          />
          I am willing to relocate
        </label>
      </div>
      <Status saving={saving} feedback={feedback} action="Save preferences" />
    </form>
  );
}

export function SkillsForm({ skills }: { skills: ReadonlyArray<{ id: string; name: string; level: string | null; years: number | null }> }) {
  const [values, setValues] = useState({ name: "", level: "", years: "" });
  const { saving, feedback, send } = useSaver();

  return (
    <div>
      {skills.length > 0 && (
        <ul className="mb-4 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <li key={skill.id} className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
              <span>
                {skill.name}
                {skill.level ? ` · ${skill.level}` : ""}
                {skill.years ? ` · ${skill.years}y` : ""}
              </span>
              <button
                type="button"
                aria-label={`Remove ${skill.name}`}
                onClick={() => send(`/api/profile/skills?id=${encodeURIComponent(skill.id)}`, "DELETE")}
                className="text-slate-500 hover:text-red-700"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const saved = await send("/api/profile/skills", "POST", values);
          if (saved) setValues({ name: "", level: "", years: "" });
        }}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Skill">
            <input
              value={values.name}
              onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
              required
              className={inputClass}
            />
          </Field>
          <Field label="Level">
            <select
              value={values.level}
              onChange={(event) => setValues((current) => ({ ...current, level: event.target.value }))}
              className={inputClass}
            >
              <option value="">Not set</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </Field>
          <Field label="Years">
            <input
              type="number"
              min={0}
              step="0.5"
              value={values.years}
              onChange={(event) => setValues((current) => ({ ...current, years: event.target.value }))}
              className={inputClass}
            />
          </Field>
        </div>
        <Status saving={saving} feedback={feedback} action="Add skill" />
      </form>
    </div>
  );
}

export function RecordQuickForm({ type }: { type: "experience" | "education" }) {
  const experience = type === "experience";
  const initial: Record<string, string> = experience
    ? { company: "", role: "", startDate: "", endDate: "", description: "" }
    : { institution: "", degree: "", field: "", startDate: "", endDate: "", grade: "" };
  const [values, setValues] = useState<Record<string, string>>(initial);
  const { saving, feedback, send } = useSaver();
  const labels: Record<string, string> = {
    company: "Company",
    role: "Role",
    institution: "Institution",
    degree: "Degree",
    field: "Field of study",
    startDate: "Start date",
    endDate: "End date",
    grade: "Grade",
    description: "Description",
  };

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        const saved = await send(`/api/profile/${type}`, "POST", values);
        if (saved) setValues(initial);
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {Object.keys(initial).map((field) => (
          <Field key={field} label={labels[field] ?? field}>
            {field === "description" ? (
              <textarea
                value={values[field]}
                onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))}
                rows={3}
                className={inputClass}
              />
            ) : (
              <input
                type={field.endsWith("Date") ? "date" : "text"}
                value={values[field]}
                onChange={(event) => setValues((current) => ({ ...current, [field]: event.target.value }))}
                required={field === "company" || field === "role" || field === "institution" || field === "degree"}
                className={inputClass}
              />
            )}
          </Field>
        ))}
      </div>
      <Status saving={saving} feedback={feedback} action={experience ? "Add experience" : "Add education"} />
    </form>
  );
}

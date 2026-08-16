"use client";

import { CheckCircle2, FileText, Loader2, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";

export type ProfileValues = {
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  professionalTitle: string;
  summary: string;
  location: string;
  countryCode: string;
  city: string;
  phone: string;
  experienceLevel: string;
  coverLetter: string;
  certifications: string;
  projects: string;
  references: string;
};

const experienceLevels = [
  { value: "ENTRY_LEVEL", label: "Entry Level" },
  { value: "MID_LEVEL", label: "Mid Level" },
  { value: "SENIOR_LEVEL", label: "Senior Level" },
  { value: "OTHER", label: "Other" },
];

const textFields = [
  ["firstName", "First name"],
  ["lastName", "Last name"],
  ["email", "Email address"],
  ["phone", "Phone number"],
  ["name", "Full name"],
  ["professionalTitle", "Professional title"],
  ["location", "Location"],
  ["countryCode", "Country code"],
  ["city", "City"],
] as const;

const longFields = [
  ["summary", "Professional summary", 5],
  ["coverLetter", "Default cover letter", 6],
  ["certifications", "Certifications (one per line)", 3],
  ["projects", "Projects / portfolio (one per line)", 3],
  ["references", "References (name, company, email, phone, designation)", 3],
] as const;

const inputClassName =
  "mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600";

export function ProfileEditor({ initial, resume }: { initial: ProfileValues; resume: { url: string | null; name: string | null } }) {
  const [values, setValues] = useState(initial);
  const [storedResume, setStoredResume] = useState(resume);
  const [status, setStatus] = useState<string>();
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function update(field: keyof ProfileValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setStatus(undefined);
    setError(undefined);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const result = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) setError(result.error ?? "Unable to save profile.");
      else setStatus(result.message ?? "Profile saved.");
    } catch {
      setError("Unable to reach the server. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadResume(file: File | undefined) {
    if (!file) return;
    setStatus(undefined);
    setError(undefined);
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Upload your resume as a PDF file.");
      return;
    }
    const payload = new FormData();
    payload.set("resume", file);
    setUploading(true);
    try {
      const response = await fetch("/api/candidate/resume", { method: "POST", body: payload });
      const result = (await response.json()) as { resumeUrl?: string; resumeFileName?: string; message?: string; error?: string };
      if (!response.ok || !result.resumeUrl) {
        setError(result.error ?? "Unable to upload the resume.");
        return;
      }
      setStoredResume({ url: result.resumeUrl, name: result.resumeFileName ?? file.name });
      setStatus(result.message ?? "Resume saved to your profile.");
    } catch {
      setError("Unable to reach the server. Try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form onSubmit={save} className="rounded-2xl border bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold text-teal-700">CANDIDATE PROFILE</p>
      <h2 className="mt-1 text-xl font-semibold text-slate-950">Review and update your details</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        These details pre-fill every job application form, and each application you submit updates them here.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {textFields.map(([field, label]) => (
          <label key={field} className="text-sm font-medium text-slate-700">
            {label}
            <input
              value={values[field]}
              onChange={(event) => update(field, event.target.value)}
              required={field === "name"}
              type={field === "email" ? "email" : field === "phone" ? "tel" : "text"}
              className={inputClassName}
            />
            {field === "email" && <span className="mt-1 block text-xs font-normal text-slate-500">We&apos;ll never share your email with anyone else.</span>}
            {field === "phone" && <span className="mt-1 block text-xs font-normal text-slate-500">Include country code if applicable</span>}
          </label>
        ))}
      </div>

      <fieldset className="mt-5">
        <legend className="text-sm font-medium text-slate-700">Experience level</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {experienceLevels.map((level) => (
            <label key={level.value} className="flex items-center gap-3 rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-700 has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50">
              <input
                type="radio"
                name="experienceLevel"
                value={level.value}
                checked={values.experienceLevel === level.value}
                onChange={(event) => update("experienceLevel", event.target.value)}
                className="h-4 w-4 text-teal-700 focus:ring-teal-600"
              />
              {level.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <p className="text-sm font-medium text-slate-700">Resume/CV (PDF)</p>
        <div className="mt-1 flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-60"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UploadCloud className="h-4 w-4" aria-hidden="true" />}
            {uploading ? "Uploading…" : "Upload PDF"}
          </button>
          <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" onChange={(event) => void uploadResume(event.target.files?.[0])} className="sr-only" />
          {storedResume.url ? (
            <span className="flex items-center gap-2 text-sm text-slate-700">
              <FileText className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <a href={storedResume.url} target="_blank" rel="noreferrer" className="font-medium text-teal-700 underline">
                {storedResume.name ?? "Resume on file"}
              </a>
            </span>
          ) : (
            <span className="text-sm text-slate-600">No resume uploaded yet. PDF only, up to 5 MB.</span>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-4">
        {longFields.map(([field, label, rows]) => (
          <label key={field} className="text-sm font-medium text-slate-700">
            {label}
            <textarea value={values[field]} onChange={(event) => update(field, event.target.value)} rows={rows} className={inputClassName} />
          </label>
        ))}
      </div>

      <button disabled={saving} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60">
        {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {saving ? "Saving…" : "Save profile"}
      </button>

      {status && (
        <p className="mt-3 flex items-center gap-2 text-sm text-teal-700">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </form>
  );
}

"use client";

import { useState } from "react";

type FormValues = Record<string, string>;

function RecordForm({ type }: { type: "education" | "experience" }) {
  const education = type === "education";
  const initial: FormValues = education
    ? { institution: "", degree: "", field: "", startDate: "", endDate: "", grade: "" }
    : { company: "", role: "", startDate: "", endDate: "", description: "", referenceName: "", referenceEmail: "", referencePhone: "", referenceRole: "" };
  const [values, setValues] = useState<FormValues>(initial);
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setSaving(true); setMessage(undefined); setError(undefined);
    try { const response = await fetch(`/api/profile/${type}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(values) }); const text = await response.text(); const result = text ? JSON.parse(text) as { message?: string; error?: string } : {}; if (!response.ok) setError(result.error ?? "Unable to save record."); else { setMessage(result.message ?? "Saved."); setValues(initial); } } catch { setError("Unable to reach the server."); } finally { setSaving(false); }
  }
  const fields = education ? [["institution", "Institution"], ["degree", "Degree"], ["field", "Field of study"], ["startDate", "Start date"], ["endDate", "End date"], ["grade", "Grade"]] : [["company", "Company / organization"], ["role", "Role / designation"], ["startDate", "Start date"], ["endDate", "End date"], ["referenceName", "Reference name"], ["referenceEmail", "Reference email"], ["referencePhone", "Reference phone"], ["referenceRole", "Reference designation"]];
  return <form onSubmit={submit} className="rounded-2xl border bg-white p-6 shadow-sm"><h2 className="text-xl font-semibold text-slate-950">Add {education ? "education" : "work experience"}</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{fields.map(([key, label]) => <label key={key} className="text-sm font-medium text-slate-700">{label}<input required={key === "institution" || key === "degree" || key === "company" || key === "role"} type={key.toLowerCase().includes("date") ? "date" : key.toLowerCase().includes("email") ? "email" : "text"} value={values[key] ?? ""} onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))} className="mt-1 block w-full rounded-xl border px-3 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" /></label>)}{!education && <label className="text-sm font-medium text-slate-700 sm:col-span-2">Responsibilities and achievements<textarea value={values.description ?? ""} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} rows={4} className="mt-1 block w-full rounded-xl border px-3 py-2.5" /></label>}</div><button disabled={saving} className="mt-4 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Saving…" : `Save ${education ? "education" : "experience"}`}</button>{message && <p className="mt-3 text-sm text-teal-700">{message}</p>}{error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}</form>;
}

export function ProfileRecordForms() { return <><RecordForm type="education" /><RecordForm type="experience" /></>; }

"use client";

import { X } from "lucide-react";
import { useState, type ReactNode } from "react";

export function DashboardCard({ title, value, detail, details, children }: { title: string; value?: string; detail?: string; details: ReadonlyArray<{ label: string; value: string }>; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <><button type="button" onClick={() => setOpen(true)} className="w-full rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:border-teal-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-teal-600">{value ? <><p className="text-sm text-slate-500">{title}</p><p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></> : children}</button>{open && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4" role="presentation" onMouseDown={() => setOpen(false)}><div role="dialog" aria-modal="true" aria-label={`${title} details`} className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl" onMouseDown={(event) => event.stopPropagation()}><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-teal-700">DASHBOARD DETAIL</p><h2 className="mt-1 text-xl font-semibold text-slate-950">{title}</h2></div><button type="button" onClick={() => setOpen(false)} aria-label="Close details" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button></div><dl className="mt-6 divide-y">{details.map((item) => <div key={item.label} className="flex justify-between gap-5 py-3 text-sm"><dt className="text-slate-500">{item.label}</dt><dd className="text-right font-medium text-slate-900">{item.value}</dd></div>)}</dl></div></div>}</>;
}

export function JobMatchCard({ title, company, location, score, details }: { title: string; company: string; location: string; score: number; details: ReadonlyArray<{ label: string; value: string }> }) {
  return <DashboardCard title={title} details={details}><div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold text-slate-900">{title}</h3><p className="mt-1 text-sm text-slate-600">{company} · {location}</p></div><span className="rounded-full bg-teal-50 px-2.5 py-1 text-sm font-semibold text-teal-800">{score}%</span></div></DashboardCard>;
}

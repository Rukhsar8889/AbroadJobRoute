"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type IngestResult = {
  title: string;
  company: string;
  authenticity: { status: string; score: number; riskFlags: string[] } | null;
  sponsorship: { status: string; confidence: number } | null;
  match: { overallScore: number; strengths: string[]; gaps: string[] } | null;
};

export function JobImport() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<IngestResult>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    setResult(undefined);
    try {
      const response = await fetch("/api/jobs/ingest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, url: url || undefined }),
      });
      const payload = (await response.json()) as IngestResult & { error?: string };
      if (!response.ok) setError(payload.error ?? "Unable to analyse this job.");
      else {
        setResult(payload);
        setText("");
        router.refresh();
      }
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-950">Analyse a job posting</h2>
      <p className="text-sm text-slate-600">Paste the full advert text (and the posting URL if you have it). Parsing, authenticity, sponsorship, and match scoring all run on the text you supply.</p>
      <label className="mt-4 block text-sm font-medium text-slate-700">
        Posting URL (optional)
        <input value={url} onChange={(event) => setUrl(event.target.value)} className="mt-1 block w-full rounded-xl border px-3 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" />
      </label>
      <label className="mt-4 block text-sm font-medium text-slate-700">
        Job description
        <textarea value={text} onChange={(event) => setText(event.target.value)} rows={8} required className="mt-1 block w-full rounded-xl border px-3 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" />
      </label>
      <button disabled={busy} className="mt-4 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Analysing…" : "Analyse job"}</button>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {result && (
        <div className="mt-4 rounded-xl border p-4 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">{result.title} — {result.company}</p>
          <p>Authenticity {result.authenticity?.score ?? "—"} ({result.authenticity?.status ?? "UNKNOWN"}) · Sponsorship {result.sponsorship?.status ?? "UNKNOWN"} · Match {result.match?.overallScore ?? "—"}%</p>
          {result.match?.gaps.length ? <p className="mt-1 text-slate-600">Gaps: {result.match.gaps.join("; ")}</p> : null}
        </div>
      )}
    </form>
  );
}

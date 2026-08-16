"use client";

import { useState } from "react";

type CvFormat = {
  id: string;
  label: string;
  documentName: string;
  countryCodes: string[];
  style: string;
  maxPages: number;
  includePhoto: boolean;
  rules: string[];
};

type TemplateAsset = { id: string; name: string; countryCode: string | null; format: string; fileSize: number; createdAt: string };

type GenerateResult = { fileName: string; downloadUrl: string; atsScore: number; compliance: { rules: string[]; warnings: string[] }; sections: string[] };

export function CvStudio({ formats, templates: initialTemplates }: { formats: CvFormat[]; templates: TemplateAsset[] }) {
  const [formatId, setFormatId] = useState(formats[0]?.id ?? "");
  const [fileFormat, setFileFormat] = useState<"PDF" | "DOCX">("PDF");
  const [targetRole, setTargetRole] = useState("");
  const [templateAssetId, setTemplateAssetId] = useState("");
  const [templates, setTemplates] = useState(initialTemplates);
  const [result, setResult] = useState<GenerateResult>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const selected = formats.find((format) => format.id === formatId);

  async function generate(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    setResult(undefined);
    try {
      const response = await fetch("/api/cv/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ formatId, fileFormat, targetRole: targetRole || undefined, templateAssetId: templateAssetId || undefined }),
      });
      const payload = (await response.json()) as GenerateResult & { error?: string };
      if (!response.ok) setError(payload.error ?? "Unable to generate the CV.");
      else setResult(payload);
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadTemplate(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(undefined);
    const body = new FormData();
    body.append("file", file);
    body.append("name", file.name);
    if (selected) body.append("countryCode", selected.countryCodes[0]);
    try {
      const response = await fetch("/api/cv/templates", { method: "POST", body });
      const payload = (await response.json()) as { template?: TemplateAsset; error?: string };
      if (!response.ok || !payload.template) setError(payload.error ?? "Unable to upload the template.");
      else setTemplates((current) => [payload.template as TemplateAsset, ...current]);
    } catch {
      setError("Unable to upload the template.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={generate} className="rounded-2xl border bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-teal-700">COUNTRY CV GENERATOR</p>
        <h2 className="mt-1 text-xl font-semibold text-slate-950">Generate a localized CV from your master profile</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Country format
            <select value={formatId} onChange={(event) => setFormatId(event.target.value)} className="mt-1 block w-full rounded-xl border px-3 py-2.5 outline-none focus:ring-2 focus:ring-teal-600">
              {formats.map((format) => (
                <option key={format.id} value={format.id}>{format.label}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            File format
            <select value={fileFormat} onChange={(event) => setFileFormat(event.target.value as "PDF" | "DOCX")} className="mt-1 block w-full rounded-xl border px-3 py-2.5 outline-none focus:ring-2 focus:ring-teal-600">
              <option value="PDF">PDF</option>
              <option value="DOCX">DOCX</option>
            </select>
          </label>
          <label className="text-sm font-medium text-slate-700">
            Target role (optional)
            <input value={targetRole} onChange={(event) => setTargetRole(event.target.value)} className="mt-1 block w-full rounded-xl border px-3 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Layout template
            <select value={templateAssetId} onChange={(event) => setTemplateAssetId(event.target.value)} className="mt-1 block w-full rounded-xl border px-3 py-2.5 outline-none focus:ring-2 focus:ring-teal-600">
              <option value="">System template for this country</option>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>{template.name}</option>
              ))}
            </select>
          </label>
        </div>
        {selected && (
          <ul className="mt-4 space-y-1 text-sm leading-6 text-slate-600">
            <li>Document name: {selected.documentName} · Style: {selected.style} · Max pages: {selected.maxPages} · Photo: {selected.includePhoto ? "customary" : "not used"}</li>
            {selected.rules.map((rule) => (
              <li key={rule}>• {rule}</li>
            ))}
          </ul>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button disabled={busy} className="rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Working…" : "Generate CV"}</button>
          <label className="cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-semibold text-slate-700">
            Upload DOCX/PDF template
            <input type="file" accept=".pdf,.docx" onChange={uploadTemplate} className="hidden" />
          </label>
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      </form>

      {result && (
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-950">{result.fileName}</h3>
          <p className="mt-1 text-sm text-slate-600">ATS readability score: {result.atsScore}/100 · Sections: {result.sections.join(", ")}</p>
          {result.compliance.warnings.length > 0 && (
            <ul className="mt-3 space-y-1 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              {result.compliance.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          )}
          <a href={result.downloadUrl} className="mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">Download</a>
        </section>
      )}

      {templates.length > 0 && (
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-950">Your uploaded templates</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            {templates.map((template) => (
              <li key={template.id}>{template.name} · {template.format} · {(template.fileSize / 1024).toFixed(0)} KB{template.countryCode ? ` · ${template.countryCode}` : ""}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

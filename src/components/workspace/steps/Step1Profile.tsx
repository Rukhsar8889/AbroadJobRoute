"use client";

import { FileText, LoaderCircle, Trash2, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import { TagInput } from "@/components/workspace/tag-input";
import type { ParsedCvFacts, WorkspaceCvValues, WorkspaceProfileValues } from "@/lib/workspace-types";

const ACCEPTED = ".pdf,.docx";
const MAX_BYTES = 5 * 1024 * 1024;

export function Step1Profile({
  values,
  onChange,
  cv,
  onCvChange,
  manual,
  onManualChange,
}: {
  values: WorkspaceProfileValues;
  onChange: (values: WorkspaceProfileValues) => void;
  cv: WorkspaceCvValues;
  onCvChange: (cv: WorkspaceCvValues) => void;
  manual: boolean;
  onManualChange: (manual: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState<string>();
  const [extractedFields, setExtractedFields] = useState<string[]>([]);

  const showFields = manual || Boolean(cv) || Boolean(values.name);

  async function upload(file: File) {
    setError(undefined);
    if (file.size > MAX_BYTES) {
      setError("That file is larger than 5MB. Upload a smaller PDF or DOCX.");
      return;
    }
    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith(".pdf") && !lowerName.endsWith(".docx")) {
      setError("Only PDF and DOCX files can be parsed.");
      return;
    }

    setParsing(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/workspace/parse-cv", { method: "POST", body });
      const text = await response.text();
      const result = text ? (JSON.parse(text) as Partial<ParsedCvFacts> & { error?: string }) : {};
      if (!response.ok || !result.rawText || !result.fileName) {
        setError(result.error ?? "That CV could not be parsed.");
        return;
      }
      onCvChange({ fileName: result.fileName, rawText: result.rawText });
      setExtractedFields(result.extractedFields ?? []);
      onChange({
        name: result.name || values.name,
        email: result.email || values.email,
        currentRole: values.currentRole,
        skills: result.skills?.length ? Array.from(new Set([...values.skills, ...result.skills])) : values.skills,
        experienceYears: result.experienceYears ? String(result.experienceYears) : values.experienceYears,
      });
    } catch {
      setError("Unable to reach the server. Try again.");
    } finally {
      setParsing(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-slate-950">Master CV and profile</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Upload your CV so the fields below can be pre-filled from its actual text. Every value stays editable and
          nothing is saved until you activate the workspace.
        </p>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files?.[0];
          if (file) void upload(file);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition ${
          dragging ? "border-teal-500 bg-teal-50/60" : "border-slate-200 bg-slate-50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
            event.target.value = "";
          }}
        />
        {parsing ? (
          <div className="space-y-3">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Extracting text from your CV…
            </p>
            <div className="space-y-2">
              {[0, 1, 2].map((row) => (
                <div key={row} className="mx-auto h-3 max-w-md animate-pulse rounded bg-slate-200" />
              ))}
            </div>
          </div>
        ) : cv ? (
          <div className="flex flex-col items-center gap-2">
            <p className="inline-flex items-center gap-2 text-sm font-medium text-slate-800">
              <FileText className="h-4 w-4 text-teal-700" aria-hidden="true" /> {cv.fileName}
            </p>
            <p className="text-xs text-slate-500">
              {extractedFields.length
                ? `Pre-filled from CV: ${extractedFields.join(", ")}. Review every field below.`
                : "No fields could be read with confidence — enter them below."}
            </p>
            <button
              type="button"
              onClick={() => {
                onCvChange(null);
                setExtractedFields([]);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-800"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove file
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <UploadCloud className="h-6 w-6 text-teal-700" aria-hidden="true" />
            <p className="text-sm font-medium text-slate-800">Drag and drop your CV here</p>
            <p className="text-xs text-slate-500">PDF or DOCX, up to 5MB</p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-1 rounded-xl bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Choose file
            </button>
            <button
              type="button"
              onClick={() => onManualChange(true)}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Skip &amp; enter manually
            </button>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {showFields && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Full name
            <input
              value={values.name}
              onChange={(event) => onChange({ ...values, name: event.target.value })}
              required
              className="mt-1.5 block w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-600"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Current role
            <input
              value={values.currentRole}
              onChange={(event) => onChange({ ...values, currentRole: event.target.value })}
              placeholder="Senior Full Stack Engineer"
              className="mt-1.5 block w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-600"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Email from CV (optional)
            <input
              value={values.email}
              type="email"
              onChange={(event) => onChange({ ...values, email: event.target.value })}
              className="mt-1.5 block w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-600"
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Years of experience
            <input
              value={values.experienceYears}
              inputMode="decimal"
              onChange={(event) => onChange({ ...values, experienceYears: event.target.value.replace(/[^\d.]/g, "") })}
              className="mt-1.5 block w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-600"
            />
          </label>
          <div className="sm:col-span-2">
            <TagInput
              label="Primary skills"
              placeholder="Type a skill and press Enter"
              hint="Only keep skills you can evidence in an interview."
              values={values.skills}
              onChange={(skills) => onChange({ ...values, skills })}
              maxTags={40}
              maxLength={60}
            />
          </div>
        </div>
      )}
    </div>
  );
}

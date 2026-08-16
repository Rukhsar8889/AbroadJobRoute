"use client";

import { X } from "lucide-react";
import { useState } from "react";

export function TagInput({
  label,
  placeholder,
  hint,
  values,
  onChange,
  maxTags = 20,
  maxLength = 120,
}: {
  label: string;
  placeholder: string;
  hint?: string;
  values: string[];
  onChange: (values: string[]) => void;
  maxTags?: number;
  maxLength?: number;
}) {
  const [draft, setDraft] = useState("");

  function commit(raw: string) {
    const entries = raw
      .split(",")
      .map((entry) => entry.trim().slice(0, maxLength))
      .filter(Boolean);
    if (!entries.length) return;
    const merged = [...values];
    for (const entry of entries) {
      if (merged.length >= maxTags) break;
      if (!merged.some((value) => value.toLowerCase() === entry.toLowerCase())) merged.push(entry);
    }
    onChange(merged);
    setDraft("");
  }

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700">
        {label}
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 rounded-xl border bg-white p-2 focus-within:ring-2 focus-within:ring-teal-600">
          {values.map((value) => (
            <span key={value} className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2 py-1 text-xs font-medium text-teal-900">
              {value}
              <button
                type="button"
                onClick={() => onChange(values.filter((item) => item !== value))}
                className="rounded text-teal-700 hover:text-teal-900"
              >
                <span className="sr-only">Remove {value}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
          <input
            value={draft}
            placeholder={values.length >= maxTags ? "Limit reached" : placeholder}
            disabled={values.length >= maxTags}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === ",") {
                event.preventDefault();
                commit(draft);
              }
              if (event.key === "Backspace" && !draft && values.length) onChange(values.slice(0, -1));
            }}
            onBlur={() => commit(draft)}
            className="min-w-[8rem] flex-1 border-0 px-1 py-1 text-sm outline-none disabled:bg-transparent"
          />
        </div>
      </label>
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

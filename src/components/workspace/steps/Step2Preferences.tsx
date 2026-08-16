"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TagInput } from "@/components/workspace/tag-input";
import {
  SETUP_COUNTRIES,
  SETUP_CURRENCIES,
  WORK_MODELS,
  countryLabel,
  workModelLabel,
  type WorkModel,
  type WorkspacePreferenceValues,
} from "@/lib/workspace-types";

export function Step2Preferences({
  values,
  onChange,
}: {
  values: WorkspacePreferenceValues;
  onChange: (values: WorkspacePreferenceValues) => void;
}) {
  const [countriesOpen, setCountriesOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setCountriesOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function toggleCountry(code: string) {
    const selected = values.countries.includes(code)
      ? values.countries.filter((value) => value !== code)
      : [...values.countries, code];
    onChange({ ...values, countries: selected });
  }

  function toggleWorkModel(model: WorkModel) {
    const selected = values.workModel.includes(model)
      ? values.workModel.filter((value) => value !== model)
      : [...values.workModel, model];
    onChange({ ...values, workModel: selected });
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-slate-950">Target preferences</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          These targets drive job filtering, country CV conventions, and match scoring.
        </p>
      </div>

      <TagInput
        label="Target job titles"
        placeholder="e.g. Senior Full Stack Engineer"
        hint="Add each title you would genuinely apply for."
        values={values.jobTitles}
        onChange={(jobTitles) => onChange({ ...values, jobTitles })}
      />

      <div ref={containerRef} className="relative">
        <span className="block text-sm font-medium text-slate-700">Target countries / regions</span>
        <button
          type="button"
          onClick={() => setCountriesOpen((open) => !open)}
          aria-expanded={countriesOpen}
          className="mt-1.5 flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 py-2.5 text-left text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
        >
          <span className={values.countries.length ? "text-slate-900" : "text-slate-400"}>
            {values.countries.length ? values.countries.map(countryLabel).join(", ") : "Select one or more countries"}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
        </button>
        {countriesOpen && (
          <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-xl border bg-white p-1 shadow-lg">
            {SETUP_COUNTRIES.map((country) => {
              const selected = values.countries.includes(country.code);
              return (
                <li key={country.code}>
                  <button
                    type="button"
                    onClick={() => toggleCountry(country.code)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-teal-50"
                  >
                    <span>
                      <span aria-hidden="true">{country.flag}</span> {country.name}
                    </span>
                    {selected && <Check className="h-4 w-4 text-teal-700" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-slate-700">Work model</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {WORK_MODELS.map((model) => (
            <label
              key={model}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${
                values.workModel.includes(model) ? "border-teal-500 bg-teal-50 text-teal-900" : "bg-white text-slate-700"
              }`}
            >
              <input
                type="checkbox"
                checked={values.workModel.includes(model)}
                onChange={() => toggleWorkModel(model)}
                className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              {workModelLabel(model)}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-medium text-slate-700">
          Expected salary (min)
          <input
            value={values.salaryMin}
            inputMode="numeric"
            onChange={(event) => onChange({ ...values, salaryMin: event.target.value.replace(/[^\d]/g, "") })}
            className="mt-1.5 block w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-600"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Expected salary (max)
          <input
            value={values.salaryMax}
            inputMode="numeric"
            onChange={(event) => onChange({ ...values, salaryMax: event.target.value.replace(/[^\d]/g, "") })}
            className="mt-1.5 block w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-600"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Currency
          <select
            value={values.currency}
            onChange={(event) => onChange({ ...values, currency: event.target.value })}
            className="mt-1.5 block w-full rounded-xl border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="">Select</option>
            {SETUP_CURRENCIES.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

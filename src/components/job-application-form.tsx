"use client";

import { CheckCircle2, FileText, Loader2, UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type DragEvent } from "react";

export type ApplicationFormPosition = { id: string; title: string; companyName: string; location: string };

export type ApplicationFormProfile = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  experienceLevel: string | null;
  resumeUrl: string | null;
  resumeFileName: string | null;
  coverLetter: string;
  hasProfile: boolean;
};

const experienceLevels = [
  { value: "ENTRY_LEVEL", label: "Entry Level" },
  { value: "MID_LEVEL", label: "Mid Level" },
  { value: "SENIOR_LEVEL", label: "Senior Level" },
  { value: "OTHER", label: "Other" },
];

type FormValues = {
  jobId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  experienceLevel: string;
  coverLetter: string;
  earliestStartDate: string;
  privacyConsent: boolean;
};

const inputClassName =
  "mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600";

export function JobApplicationForm({
  jobId,
  positions,
  profile,
}: {
  jobId: string;
  positions: ApplicationFormPosition[];
  profile: ApplicationFormProfile;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState<FormValues>({
    jobId,
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    phoneNumber: profile.phoneNumber,
    experienceLevel: profile.experienceLevel ?? "",
    coverLetter: profile.coverLetter,
    earliestStartDate: "",
    privacyConsent: false,
  });
  const [storedResume, setStoredResume] = useState({ url: profile.resumeUrl, name: profile.resumeFileName });
  const [selectedFile, setSelectedFile] = useState<File>();
  const [dragActive, setDragActive] = useState(false);
  const [prefilled, setPrefilled] = useState(profile.hasProfile);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const untouched = useRef(true);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const response = await fetch("/api/candidate/profile", { cache: "no-store" });
        if (!response.ok) return;
        const result = (await response.json()) as { profile?: ApplicationFormProfile };
        if (!active || !result.profile || !untouched.current) return;
        const saved = result.profile;
        setPrefilled(saved.hasProfile);
        setStoredResume({ url: saved.resumeUrl, name: saved.resumeFileName });
        setValues((current) => ({
          ...current,
          firstName: saved.firstName,
          lastName: saved.lastName,
          email: saved.email,
          phoneNumber: saved.phoneNumber,
          experienceLevel: saved.experienceLevel ?? "",
          coverLetter: saved.coverLetter,
        }));
      } catch {
        // The server-rendered profile values remain in place when the request fails.
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function update<Field extends keyof FormValues>(field: Field, value: FormValues[Field]) {
    untouched.current = false;
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function acceptFile(file: File | undefined) {
    untouched.current = false;
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setFieldErrors((current) => ({ ...current, resume: "Upload your resume as a PDF file." }));
      return;
    }
    setFieldErrors((current) => {
      const next = { ...current };
      delete next.resume;
      return next;
    });
    setSelectedFile(file);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    acceptFile(event.dataTransfer.files[0]);
  }

  function validate() {
    const errors: Record<string, string> = {};
    if (!values.jobId) errors.jobId = "Select the position you are applying for.";
    if (!values.firstName.trim()) errors.firstName = "First name is required.";
    if (!values.lastName.trim()) errors.lastName = "Last name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Enter a valid email address.";
    if (values.phoneNumber.trim().length < 5) errors.phoneNumber = "Enter a reachable phone number.";
    if (!values.experienceLevel) errors.experienceLevel = "Select your experience level.";
    if (!selectedFile && !storedResume.url) errors.resume = "Upload your resume as a PDF file.";
    if (!values.earliestStartDate) errors.earliestStartDate = "Enter your earliest possible start date.";
    if (!values.privacyConsent) errors.privacyConsent = "You must consent to the privacy policy and terms of service.";
    return errors;
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(undefined);
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const payload = new FormData();
    payload.set("jobId", values.jobId);
    payload.set("firstName", values.firstName.trim());
    payload.set("lastName", values.lastName.trim());
    payload.set("email", values.email.trim());
    payload.set("phoneNumber", values.phoneNumber.trim());
    payload.set("experienceLevel", values.experienceLevel);
    payload.set("coverLetter", values.coverLetter);
    payload.set("earliestStartDate", values.earliestStartDate);
    payload.set("privacyConsent", String(values.privacyConsent));
    if (selectedFile) payload.set("resume", selectedFile);

    setSubmitting(true);
    try {
      const response = await fetch("/api/applications/submit", { method: "POST", body: payload });
      const result = (await response.json()) as { error?: string; fieldErrors?: Record<string, string> };
      if (!response.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.error ?? "The application could not be submitted.");
        return;
      }
      setSubmitted(true);
      router.refresh();
      setTimeout(() => router.push("/applications?submitted=1"), 1200);
    } catch {
      setFormError("Unable to reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const resumeIndicator = selectedFile?.name ?? storedResume.name ?? (storedResume.url ? "Resume on file" : null);

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {prefilled && (
        <p className="flex items-start gap-2 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm leading-6 text-teal-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Your saved candidate profile has pre-filled this form. Any edits you submit also update your profile.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First Name" error={fieldErrors.firstName} htmlFor="firstName">
          <input id="firstName" name="firstName" value={values.firstName} onChange={(event) => update("firstName", event.target.value)} className={inputClassName} autoComplete="given-name" />
        </Field>
        <Field label="Last Name" error={fieldErrors.lastName} htmlFor="lastName">
          <input id="lastName" name="lastName" value={values.lastName} onChange={(event) => update("lastName", event.target.value)} className={inputClassName} autoComplete="family-name" />
        </Field>
        <Field label="Email Address" error={fieldErrors.email} htmlFor="email" helper="We'll never share your email with anyone else.">
          <input id="email" name="email" type="email" value={values.email} onChange={(event) => update("email", event.target.value)} className={inputClassName} autoComplete="email" />
        </Field>
        <Field label="Phone Number" error={fieldErrors.phoneNumber} htmlFor="phoneNumber" helper="Include country code if applicable">
          <input id="phoneNumber" name="phoneNumber" type="tel" value={values.phoneNumber} onChange={(event) => update("phoneNumber", event.target.value)} className={inputClassName} autoComplete="tel" />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Position Applied For" error={fieldErrors.jobId} htmlFor="jobId">
            <select id="jobId" name="jobId" value={values.jobId} onChange={(event) => update("jobId", event.target.value)} className={inputClassName}>
              {positions.map((position) => (
                <option key={position.id} value={position.id}>
                  {position.title} — {position.companyName}
                  {position.location ? ` (${position.location})` : ""}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-slate-700">Experience Level</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {experienceLevels.map((level) => (
            <label key={level.value} className="flex items-center gap-3 rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-700 has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50">
              <input type="radio" name="experienceLevel" value={level.value} checked={values.experienceLevel === level.value} onChange={(event) => update("experienceLevel", event.target.value)} className="h-4 w-4 text-teal-700 focus:ring-teal-600" />
              {level.label}
            </label>
          ))}
        </div>
        {fieldErrors.experienceLevel && <FieldError message={fieldErrors.experienceLevel} />}
      </fieldset>

      <div>
        <p className="text-sm font-medium text-slate-700">Resume/CV</p>
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={onDrop}
          className={`mt-1 rounded-2xl border-2 border-dashed p-6 text-center transition ${dragActive ? "border-teal-600 bg-teal-50" : "border-slate-300 bg-slate-50"}`}
        >
          <UploadCloud className="mx-auto h-6 w-6 text-slate-500" aria-hidden="true" />
          <p className="mt-2 text-sm text-slate-600">Drag and drop your PDF resume here, or</p>
          <button type="button" onClick={() => fileInputRef.current?.click()} className="mt-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100">
            Choose PDF file
          </button>
          <input ref={fileInputRef} id="resume" name="resume" type="file" accept="application/pdf,.pdf" onChange={(event) => acceptFile(event.target.files?.[0])} className="sr-only" />
          <p className="mt-2 text-xs text-slate-500">PDF only, up to 5 MB.</p>
        </div>
        {resumeIndicator && (
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-700">
            <FileText className="h-4 w-4 text-teal-700" aria-hidden="true" />
            {selectedFile ? "New file selected: " : "Currently on file: "}
            {storedResume.url && !selectedFile ? (
              <a href={storedResume.url} target="_blank" rel="noreferrer" className="font-medium text-teal-700 underline">
                {resumeIndicator}
              </a>
            ) : (
              <span className="font-medium">{resumeIndicator}</span>
            )}
          </p>
        )}
        {fieldErrors.resume && <FieldError message={fieldErrors.resume} />}
      </div>

      <Field label="Cover Letter" error={fieldErrors.coverLetter} htmlFor="coverLetter">
        <textarea id="coverLetter" name="coverLetter" rows={6} value={values.coverLetter} onChange={(event) => update("coverLetter", event.target.value)} className={inputClassName} />
      </Field>

      <div className="sm:max-w-xs">
        <Field label="Earliest Possible Start Date" error={fieldErrors.earliestStartDate} htmlFor="earliestStartDate">
          <input id="earliestStartDate" name="earliestStartDate" type="date" value={values.earliestStartDate} onChange={(event) => update("earliestStartDate", event.target.value)} className={inputClassName} />
        </Field>
      </div>

      <div>
        <label className="flex items-start gap-3 text-sm text-slate-700">
          <input type="checkbox" name="privacyConsent" checked={values.privacyConsent} onChange={(event) => update("privacyConsent", event.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600" />
          I consent to the privacy policy and terms of service.
        </label>
        {fieldErrors.privacyConsent && <FieldError message={fieldErrors.privacyConsent} />}
      </div>

      {formError && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {formError}
        </p>
      )}

      <button type="submit" disabled={submitting || submitted} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60">
        {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {submitting ? "Submitting…" : "Submit Application"}
      </button>

      {submitted && (
        <div role="status" className="fixed bottom-6 right-6 z-40 flex items-start gap-3 rounded-2xl border border-teal-200 bg-white p-4 shadow-lg">
          <CheckCircle2 className="mt-0.5 h-5 w-5 text-teal-700" aria-hidden="true" />
          <span className="text-sm text-slate-800">
            Application submitted and your candidate profile was updated.
            <br />
            Redirecting to your applications…
          </span>
        </div>
      )}
    </form>
  );
}

function Field({ label, htmlFor, helper, error, children }: { label: string; htmlFor: string; helper?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {helper && <p className="mt-1 text-xs text-slate-500">{helper}</p>}
      {error && <FieldError message={error} />}
    </div>
  );
}

function FieldError({ message }: { message: string }) {
  return (
    <p role="alert" className="mt-1 text-xs font-medium text-red-700">
      {message}
    </p>
  );
}

"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

function googleError(code: string | null) {
  if (code === "google_not_configured") return "Google sign-in has not been configured by this workspace yet.";
  if (code === "google_failed") return "Google sign-in did not complete. Please try again or use your email and password.";
  return null;
}

export function AuthForm() {
  const parameters = useSearchParams();
  const [mode, setMode] = useState<"register" | "login">("register");
  const [error, setError] = useState<string | null>(googleError(parameters.get("error")));
  const [loading, setLoading] = useState(false);
  async function submit(formData: FormData) { 
    setLoading(true); setError(null);
    const payload = Object.fromEntries(formData);
    let response: Response;
    try {
      response = await fetch(`/api/auth/${mode === "register" ? "register" : "login"}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    } catch {
      setError("Could not reach the server. Check your connection and try again."); setLoading(false); return;
    }
    let result: { error?: string } = {};
    try { result = (await response.json()) as { error?: string }; } catch { result = {}; }
    if (!response.ok) { setError(result.error ?? `Unable to continue (server error ${response.status}). Please try again.`); setLoading(false); return; }
    window.location.assign("/dashboard");
  }
  return <div className="mx-auto w-full max-w-md rounded-3xl border bg-white 
  p-6 shadow-panel sm:p-8"><p className="text-sm font-semibold text-teal-700">
    ABROADJOBROUTE</p><h1 className="mt-2 text-2xl font-semibold text-slate-950">
      {mode === "register" ? "Create your account" : "Welcome back"}</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">Your profile and application
         information remain private to your account.</p>
         {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
         <form action={submit} className="mt-6 space-y-4">{mode === "register" && <label className="block text-sm font-medium text-slate-700">Full name<input required name="name" minLength={2} maxLength={100} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" /></label>}<label className="block text-sm font-medium text-slate-700">Email address<input required name="email" type="email" autoComplete="email" className="mt-1.5 w-full rounded-xl border px-3 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" /></label><label className="block text-sm font-medium text-slate-700">Password<input required name="password" type="password" minLength={mode === "register" ? 12 : 1} autoComplete={mode === "register" ? "new-password" : "current-password"} className="mt-1.5 w-full rounded-xl border px-3 py-2.5 outline-none focus:ring-2 focus:ring-teal-600" /></label><button disabled={loading} className="w-full rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{loading ? "Please wait…" : mode === "register" ? "Create account" : "Sign in"}</button></form><div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />OR<span className="h-px flex-1 bg-slate-200" /></div><button type="button" onClick={() => window.location.assign("/api/auth/google")} className="block w-full rounded-xl border px-4 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50">Continue with Google</button><button type="button" onClick={() => { setMode(mode === "register" ? "login" : "register"); setError(null); }} className="mt-5 w-full text-sm font-medium text-teal-700 hover:text-teal-800">{mode === "register" ? "Already have an account? Sign in" : "Need an account? Create one"}</button></div>;
}

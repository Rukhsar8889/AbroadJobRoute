import { AuthForm } from "@/components/auth-form";
import { Suspense } from "react";

export default function LoginPage() { return <main className="grid min-h-screen place-items-center bg-slate-50 p-4"><Suspense fallback={<div className="rounded-3xl border bg-white p-8 text-sm text-slate-600 shadow-panel">Loading secure account access…</div>}><AuthForm /></Suspense></main>; }

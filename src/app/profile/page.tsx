import { getCurrentUser } from "@/lib/auth";
import { AppShell } from "@/components/app-shell";
import { ResumeUpload } from "@/components/resume-upload";
import { redirect } from "next/navigation";
export default async function ProfilePage() { const user = await getCurrentUser(); if (!user) redirect("/login"); return <AppShell><div className="mx-auto max-w-3xl space-y-6"><section><p className="text-sm font-semibold text-teal-700">CANDIDATE PROFILE</p><h1 className="mt-1 text-3xl font-semibold text-slate-950">Welcome, {user.name ?? user.email}</h1><p className="mt-2 text-slate-600">Start with your master resume. You will be able to review each extracted field.</p></section><ResumeUpload /></div></AppShell>; }

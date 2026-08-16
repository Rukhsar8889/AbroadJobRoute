import { AppShell } from "@/components/app-shell";
import Link from "next/link";
import { ArrowRight, CircleAlert } from "lucide-react";
import { notFound } from "next/navigation";

const pages: Record<string, { title: string; description: string; action: string; actionHref: string }> = {
  profile: { title: "Candidate profile", description: "Your verified personal, professional, skills, experience, education, and preference records will appear here after profile onboarding is completed.", action: "Create account", actionHref: "/login" },
  "cv-studio": { title: "CV Studio", description: "Upload a master CV, review extracted facts, and create truthful country-specific tailored versions here.", action: "Set up profile", actionHref: "/profile" },
  jobs: { title: "Job intelligence", description: "Permitted job sources, user-submitted job URLs, and manual job descriptions will appear here with their actual source timestamps and evidence.", action: "Review sources", actionHref: "/settings" },
  applications: { title: "Applications", description: "Your saved opportunities, approved application preparations, and state-change timeline will appear here.", action: "Explore jobs", actionHref: "/jobs" },
  countries: { title: "Country intelligence", description: "Data-driven CV and work-authorization conventions for target countries will be managed here.", action: "Open settings", actionHref: "/settings" },
  login: { title: "Secure account access", description: "Registration and sign-in APIs are ready. The interactive account form is the next portal screen being connected to these endpoints.", action: "Back to overview", actionHref: "/" },
};

export default async function PortalSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const page = pages[section];
  if (!page) notFound();
  return <AppShell><section className="mx-auto max-w-3xl rounded-3xl border bg-white p-7 shadow-sm sm:p-10"><p className="text-sm font-semibold text-teal-700">ABROADJOBROUTE</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{page.title}</h1><p className="mt-5 text-base leading-7 text-slate-600">{page.description}</p><div className="mt-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><CircleAlert className="mt-0.5 h-4 w-4" /><span>This area has no synthetic records. It becomes interactive only after its underlying workflow is configured and persists real user data.</span></div><Link href={page.actionHref} className="mt-8 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2">{page.action}<ArrowRight className="h-4 w-4" /></Link></section></AppShell>;
}

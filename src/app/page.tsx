import { AppShell } from "@/components/app-shell";
import { SystemStatus } from "@/components/system-status";
import { ArrowRight, FileText, SearchCheck, Sparkles } from "lucide-react";

const firstSteps = [
  {
    title: "Create your verified profile",
    description:
      "Upload your master CV once, then review every extracted field before it is used.",
    icon: FileText,
  },
  {
    title: "Analyze a real opportunity",
    description:
      "Paste a permitted job URL or description for evidence-backed analysis.",
    icon: SearchCheck,
  },
  {
    title: "Prepare with confidence",
    description:
      "Generate truthful, reviewable documents and keep the application timeline in one place.",
    icon: Sparkles,
  },
];

export default function Home() {
  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-8">
        <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-10 text-white shadow-panel sm:px-10 sm:py-14">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-teal-400/15 blur-3xl" />
          <div className="relative max-w-2xl">
            <p className="mb-4 inline-flex rounded-full border border-teal-300/25 bg-teal-300/10 px-3 py-1 text-xs font-semibold tracking-wide text-teal-100">
              YOUR CAREER COMMAND CENTER
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
              Make each international application a deliberate move.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              AbroadJobRoute turns your verified experience and real job information
              into clear, evidence-based next steps. Nothing is submitted or
              claimed without your review.
            </p>
            <a
              href="#getting-started"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-teal-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-200 focus:outline-none focus:ring-2 focus:ring-teal-200 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              Set up your career workspace <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </section>

        <SystemStatus />

        <section id="getting-started" aria-labelledby="getting-started-title">
          <div className="mb-4">
            <p className="text-sm font-medium text-teal-700">GETTING STARTED</p>
            <h2 id="getting-started-title" className="mt-1 text-2xl font-semibold text-slate-900">
              Build a trusted foundation first
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {firstSteps.map(({ title, description, icon: Icon }, index) => (
              <article key={title} className="rounded-2xl border bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-400">0{index + 1}</span>
                  <Icon className="h-5 w-5 text-teal-700" aria-hidden="true" />
                </div>
                <h3 className="mt-7 text-lg font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

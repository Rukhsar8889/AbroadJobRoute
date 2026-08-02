"use client";

import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";

type HealthResponse = { status: "ok" | "degraded"; checkedAt: string; services: Record<string, "configured" | "reachable" | "unreachable" | "not_configured"> };

export function SystemStatus() {
  const [health, setHealth] = useState<HealthResponse>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/health", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Health check failed");
        const body = await response.text();
        if (!body.trim()) throw new Error("Empty health response");
        return JSON.parse(body) as HealthResponse;
      })
      .then((payload) => active && setHealth(payload))
      .catch(() => active && setFailed(true));
    return () => { active = false; };
  }, []);

  if (!health && !failed) return <section className="flex items-center gap-2 rounded-2xl border bg-white p-4 text-sm text-slate-600"><LoaderCircle className="h-4 w-4 animate-spin" /> Checking workspace services…</section>;
  if (failed) return <section className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><CircleAlert className="h-4 w-4" /> Workspace status is temporarily unavailable. No job data has been assumed.</section>;

  const currentHealth = health as HealthResponse;
  const configured = Object.entries(currentHealth.services).filter(([, value]) => value === "configured" || value === "reachable").map(([key]) => key);
  const unreachable = Object.entries(currentHealth.services).filter(([, value]) => value === "unreachable").map(([key]) => key);
  return <section className="flex flex-wrap items-center gap-2 rounded-2xl border border-teal-100 bg-teal-50/70 p-4 text-sm text-teal-950"><CircleCheck className="h-4 w-4 text-teal-700" /><span className="font-medium">Workspace status: {currentHealth.status === "ok" ? "ready" : "needs attention"}.</span><span>{unreachable.length ? `${unreachable.join(", ")} unreachable.` : configured.length ? `${configured.join(", ")} configured.` : "No external services configured yet."}</span></section>;
}

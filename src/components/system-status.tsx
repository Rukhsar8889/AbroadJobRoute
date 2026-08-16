"use client";

import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { useWorkspace } from "@/components/workspace/workspace-provider";

export function SystemStatus() {
  const { workspace, loading, failed } = useWorkspace();

  if (failed) {
    return (
      <section className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <CircleAlert className="h-4 w-4" /> Workspace status is temporarily unavailable. No job data has been assumed.
      </section>
    );
  }

  if (!workspace) {
    return (
      <section className="flex items-center gap-2 rounded-2xl border bg-white p-4 text-sm text-slate-600">
        <LoaderCircle className="h-4 w-4 animate-spin" /> Checking workspace services…
      </section>
    );
  }

  const configuredServices = Object.entries(workspace.services)
    .filter(([, value]) => value === "configured")
    .map(([key]) => key);
  const ready = workspace.status === "configured";
  const syncedLabel = configuredServices.length
    ? `${configuredServices.map((service) => service.charAt(0).toUpperCase() + service.slice(1)).join(" & ")} synced.`
    : "No external services configured yet.";

  return (
    <section
      className={`flex flex-wrap items-center gap-2 rounded-2xl border p-4 text-sm ${
        ready ? "border-teal-100 bg-teal-50/70 text-teal-950" : "border-amber-200 bg-amber-50/80 text-amber-950"
      }`}
    >
      {ready ? (
        <CircleCheck className="h-4 w-4 text-teal-700" />
      ) : (
        <CircleAlert className="h-4 w-4 text-amber-600" />
      )}
      <span className="font-medium">Workspace status: {ready ? "ready" : "needs configuration"}.</span>
      <span>{ready ? syncedLabel : loading ? "Checking services…" : syncedLabel}</span>
    </section>
  );
}

"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { WorkspaceSetupModal } from "@/components/workspace/WorkspaceSetupModal";
import { useWorkspace } from "@/components/workspace/workspace-provider";
import { EMPTY_WORKSPACE_DRAFT } from "@/lib/workspace-types";

export function WorkspaceSetupCta() {
  const { workspace, loading } = useWorkspace();
  const [open, setOpen] = useState(false);

  const configured = workspace?.status === "configured";
  const mode = configured ? "edit" : "setup";

  function handleClick() {
    if (workspace && !workspace.signedIn) {
      window.location.assign("/login");
      return;
    }
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-teal-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-200 focus:outline-none focus:ring-2 focus:ring-teal-200 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:opacity-70"
      >
        {configured ? "Update your career workspace" : "Set up your career workspace"}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
      {open && (
        <WorkspaceSetupModal
          mode={mode}
          initialValues={workspace?.values ?? EMPTY_WORKSPACE_DRAFT}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

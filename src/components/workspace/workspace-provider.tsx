"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { WorkspaceState } from "@/lib/workspace-types";

export const workspaceQueryKey = "workspace";

type WorkspaceContextValue = {
  workspace: WorkspaceState | null;
  loading: boolean;
  failed: boolean;
  setWorkspace: (state: WorkspaceState) => void;
  refresh: () => Promise<void>;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [workspace, setWorkspaceState] = useState<WorkspaceState | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/workspace/setup", { cache: "no-store" });
      if (!response.ok) throw new Error("Workspace state unavailable");
      setWorkspaceState((await response.json()) as WorkspaceState);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({ workspace, loading, failed, setWorkspace: setWorkspaceState, refresh }),
    [workspace, loading, failed, refresh],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used inside WorkspaceProvider.");
  return context;
}

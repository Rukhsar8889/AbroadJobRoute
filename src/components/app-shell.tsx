import type { ReactNode } from "react";

import { AppShellNav } from "@/components/app-shell-nav";
import { getCurrentUser } from "@/lib/auth";

export async function AppShell({ children }: { children: ReactNode }) {
  const user = await getCurrentUser().catch(() => null);
  return <AppShellNav signedIn={Boolean(user)}>{children}</AppShellNav>;
}

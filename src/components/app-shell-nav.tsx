"use client";

import { BarChart3, Bot, BriefcaseBusiness, FileText, LayoutDashboard, LogOut, Menu, Settings, Sparkles, UserRound, X } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Profile", href: "/profile", icon: UserRound },
  { label: "CV Studio", href: "/cv-studio", icon: FileText },
  { label: "Jobs", href: "/jobs", icon: BriefcaseBusiness },
  { label: "Applications", href: "/applications", icon: BriefcaseBusiness },
  { label: "Interviews", href: "/interviews", icon: UserRound },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "AI Agents", href: "/agents", icon: Bot },
  { label: "Overview", href: "/", icon: Sparkles },
];

export function AppShellNav({ signedIn, children }: { signedIn: boolean; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Sign-out still clears the client-side view; the cookie expires server-side.
    }
    window.location.assign("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur lg:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Brand />
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <span className="sr-only">Toggle navigation</span>
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>
      <aside
        id="mobile-navigation"
        className={`${isOpen ? "block" : "hidden"} fixed inset-x-0 top-16 z-20 flex flex-col border-b bg-white p-4 shadow-lg lg:fixed lg:inset-y-0 lg:left-0 lg:top-0 lg:block lg:w-64 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:p-5 lg:shadow-none`}
      >
        <div className="hidden lg:block"><Brand /></div>
        <nav className="mt-5 space-y-1 lg:mt-10" aria-label="Main navigation">
          {navigation.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} onClick={() => setIsOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600">
              <Icon className="h-4 w-4" aria-hidden="true" /> {label}
            </Link>
          ))}
          {signedIn ? (
            <button
              type="button"
              onClick={signOut}
              disabled={signingOut}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-teal-600 disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" /> {signingOut ? "Signing out…" : "Logout"}
            </button>
          ) : (
            <Link href="/login" onClick={() => setIsOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-teal-700 transition hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-600">
              <LogOut className="h-4 w-4" aria-hidden="true" /> Sign in
            </Link>
          )}
        </nav>
      </aside>
      <main className="p-4 sm:p-6 lg:ml-64 lg:p-10">{children}</main>
    </div>
  );
}

function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 font-semibold text-slate-950">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-600 text-sm text-white">CP</span>
      AbroadJobRoute
    </Link>
  );
}

import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { PreferencesForm } from "@/components/dashboard-forms";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardSummary } from "@/lib/dashboard";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const summary = await getDashboardSummary(user.id);

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">SETTINGS</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Account and job preferences</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Preferences drive matching, discovery and the bulk apply daily limit.
          </p>
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Account</h2>
          <dl className="mt-3 divide-y text-sm">
            <div className="flex justify-between py-2">
              <dt className="text-slate-500">Name</dt>
              <dd className="font-medium text-slate-900">{user.name ?? "Not set"}</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-medium text-slate-900">{user.email}</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-slate-500">Profile completion</dt>
              <dd className="font-medium text-slate-900">{summary.profileCompletion}%</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Job preferences</h2>
          <div className="mt-4">
            <PreferencesForm initial={summary.preferenceValues} />
          </div>
        </section>
      </div>
    </AppShell>
  );
}

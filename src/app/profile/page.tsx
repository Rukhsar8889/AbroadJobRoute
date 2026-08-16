import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { ProfileEditor } from "@/components/profile-editor";
import { ProfileRecordForms } from "@/components/profile-record-forms";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = await db.candidateProfile.findUnique({ where: { userId: user.id } });

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">CANDIDATE PROFILE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Your master profile</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Everything the CV generator, matcher, and application workflows use comes from these records. Gulf-market CVs additionally require nationality, visa status, and notice period.
          </p>
        </section>
        <ProfileEditor
          initial={{
            name: user.name ?? "",
            professionalTitle: profile?.professionalTitle ?? "",
            summary: profile?.summary ?? "",
            location: profile?.location ?? "",
            countryCode: profile?.countryCode ?? "",
            city: profile?.city ?? "",
            phone: profile?.phone ?? "",
            nationality: profile?.nationality ?? "",
            visaStatus: profile?.visaStatus ?? "",
            noticePeriod: profile?.noticePeriod ?? "",
            certifications: (profile?.certifications ?? []).join("\n"),
            projects: (profile?.projects ?? []).join("\n"),
            references: (profile?.references ?? []).join("\n"),
          }}
        />
        <ProfileRecordForms />
      </div>
    </AppShell>
  );
}

import { AppShell } from "@/components/app-shell";
import { ProfileEditor } from "@/components/profile-editor";
import { ProfileRecordForms } from "@/components/profile-record-forms";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";
import { redirect } from "next/navigation";

function formatRange(start: Date | null, end: Date | null) {
  const from = start ? start.toISOString().slice(0, 10) : "—";
  const to = end ? end.toISOString().slice(0, 10) : "present";
  return `${from} → ${to}`;
}

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = await db.candidateProfile.findUnique({
    where: { userId: user.id },
    include: {
      skills: { orderBy: { name: "asc" } },
      experience: { orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] },
      education: { orderBy: { createdAt: "desc" } },
    },
  });

  const [firstName = "", ...lastNameParts] = (user.name ?? "").trim().split(/\s+/);

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">ABROADJOBROUTE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Candidate profile</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
            Complete your profile once. It pre-fills every job application form, and anything you change while applying is
            saved back here. When you are ready, choose a position from{" "}
            <Link href="/applications" className="font-semibold text-teal-700 underline">
              Applications
            </Link>
            .
          </p>
        </section>

        <ProfileEditor
          initial={{
            name: user.name ?? "",
            firstName: profile?.firstName ?? firstName,
            lastName: profile?.lastName ?? lastNameParts.join(" "),
            email: profile?.email ?? user.email,
            professionalTitle: profile?.professionalTitle ?? "",
            summary: profile?.summary ?? "",
            location: profile?.location ?? "",
            countryCode: profile?.countryCode ?? "",
            city: profile?.city ?? "",
            phone: profile?.phone ?? "",
            experienceLevel: profile?.experienceLevel ?? "",
            coverLetter: profile?.coverLetter ?? "",
            certifications: (profile?.certifications ?? []).join("\n"),
            projects: (profile?.projects ?? []).join("\n"),
            references: (profile?.references ?? []).join("\n"),
          }}
          resume={{ url: profile?.resumeUrl ?? null, name: profile?.resumeFileName ?? null }}
        />

        <ProfileRecordForms />

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-950">Saved records</h2>
          <div className="mt-4 space-y-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-700">Work experience</h3>
              {profile?.experience.length ? (
                <ul className="mt-2 space-y-2">
                  {profile.experience.map((item) => (
                    <li key={item.id} className="rounded-xl border p-3 text-sm text-slate-700">
                      <p className="font-semibold text-slate-950">
                        {item.role} · {item.company}
                      </p>
                      <p className="text-slate-600">{formatRange(item.startDate, item.endDate)}</p>
                      {item.referenceName && (
                        <p className="mt-1 text-slate-600">
                          Reference: {item.referenceName}
                          {item.referenceRole ? `, ${item.referenceRole}` : ""}
                          {item.referenceEmail ? ` · ${item.referenceEmail}` : ""}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-600">No experience records saved yet.</p>
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700">Education</h3>
              {profile?.education.length ? (
                <ul className="mt-2 space-y-2">
                  {profile.education.map((item) => (
                    <li key={item.id} className="rounded-xl border p-3 text-sm text-slate-700">
                      <p className="font-semibold text-slate-950">
                        {item.degree ?? "Programme"} · {item.institution}
                      </p>
                      <p className="text-slate-600">
                        {formatRange(item.startDate, item.endDate)}
                        {item.field ? ` · ${item.field}` : ""}
                        {item.grade ? ` · ${item.grade}` : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-600">No education records saved yet.</p>
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-700">Skills</h3>
              {profile?.skills.length ? (
                <p className="mt-2 text-sm text-slate-700">{profile.skills.map((skill) => skill.name).join(", ")}</p>
              ) : (
                <p className="mt-2 text-sm text-slate-600">No skills extracted or saved yet.</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

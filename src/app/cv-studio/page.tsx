import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { CvStudio } from "@/components/cv-studio";
import { getCurrentUser } from "@/lib/auth";
import { CV_COUNTRY_FORMATS } from "@/lib/cv/country-formats";
import { db } from "@/lib/db";

export default async function CvStudioPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const templates = await db.cvTemplateAsset.findMany({
    where: { userId: user.id, deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, countryCode: true, format: true, fileSize: true, createdAt: true },
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">CV STUDIO</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Country-specific CV generator</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Your master candidate profile is mapped into the layout, headings, and personal-detail conventions used in each market. Nothing is invented — missing data is reported as a compliance warning.
          </p>
        </section>
        <CvStudio
          formats={CV_COUNTRY_FORMATS.map((format) => ({
            id: format.id,
            label: format.label,
            documentName: format.documentName,
            countryCodes: format.countryCodes,
            style: format.style,
            maxPages: format.maxPages,
            includePhoto: format.includePhoto,
            rules: format.rules,
          }))}
          templates={templates.map((template) => ({ ...template, createdAt: template.createdAt.toISOString() }))}
        />
      </div>
    </AppShell>
  );
}

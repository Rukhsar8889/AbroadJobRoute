import { AppShell } from "@/components/app-shell";
import { JobApplicationForm } from "@/components/job-application-form";
import { getCurrentUser } from "@/lib/auth";
import { formatPositionLocation, getCandidateProfileValues, getOpenPositions } from "@/lib/candidate";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export default async function ApplyPage({ params }: { params: Promise<{ jobId: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { jobId } = await params;
  const [positions, profile] = await Promise.all([getOpenPositions(), getCandidateProfileValues(user.id)]);
  const position = positions.find((entry) => entry.id === jobId);
  if (!position) notFound();

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-teal-700">JOB APPLICATION</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{position.title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {position.companyName} · {formatPositionLocation(position)}
          </p>
          <Link href="/applications" className="mt-4 inline-block text-sm font-semibold text-teal-700 underline">
            Back to open positions
          </Link>
        </section>

        <section className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
          <JobApplicationForm
            jobId={position.id}
            positions={positions.map((entry) => ({
              id: entry.id,
              title: entry.title,
              companyName: entry.companyName,
              location: formatPositionLocation(entry),
            }))}
            profile={profile}
          />
        </section>
      </div>
    </AppShell>
  );
}

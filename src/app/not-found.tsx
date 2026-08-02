import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-md rounded-3xl border bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold text-teal-700">ABROADJOBROUTE</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          The workspace page you requested is not available or has not been configured yet.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
        >
          Return to overview
        </Link>
      </div>
    </main>
  );
}

import { AuthForm } from "@/components/auth-form";
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-4">
      <Suspense fallback={<div className="w-full max-w-md rounded-3xl border bg-white p-6 shadow-panel sm:p-8">Loading…</div>}>
        <AuthForm />
      </Suspense>
    </main>
  );
}

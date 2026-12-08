import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <h1 className="text-4xl font-bold">403 — Access Denied</h1>
      <p className="mt-2 text-sm text-slate-500">You do not have permission to access this portal.</p>
      <Link href="/" className="mt-6 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white">
        Go Home
      </Link>
    </div>
  );
}

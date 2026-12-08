import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-2 text-sm text-slate-500">The requested page could not be found.</p>
      <Link href="/" className="mt-6 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white">
        Return Home
      </Link>
    </div>
  );
}

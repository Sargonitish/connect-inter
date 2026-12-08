import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await prisma.portfolioProject.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">Projects & Case Studies</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Verified client deliveries published from our engineering archive.
      </p>

      {projects.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 dark:border-slate-700">
          No public case studies have been published yet. Add and publish projects from the Super Admin Content Manager.
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {projects.map((p) => (
            <Link key={p.id} href={`/projects/${p.slug}`} className="rounded-2xl border border-slate-200 bg-white p-6 hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-semibold uppercase text-blue-600">{p.serviceSlug}</div>
              <h2 className="mt-2 text-lg font-bold">{p.name}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{p.description}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

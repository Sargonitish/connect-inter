import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service || !service.published) notFound();

  const related = await prisma.portfolioProject.findMany({
    where: { serviceSlug: slug, published: true },
    take: 2,
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">{service.title}</h1>
      <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">{service.summary}</p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-bold">The Problem</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{service.problem}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-bold">Our Approach</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{service.approach}</p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-bold">Deliverables & Technologies</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {service.deliverables.map((d) => (
            <span key={d} className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              {d}
            </span>
          ))}
          {service.technologies.map((t) => (
            <span key={t} className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium dark:bg-slate-800">
              {t}
            </span>
          ))}
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-bold">Related Case Studies</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {related.map((p) => (
              <Link key={p.id} href={`/projects/${p.slug}`} className="rounded-xl border p-4 hover:border-blue-400">
                <div className="font-semibold">{p.name}</div>
                <div className="text-xs text-slate-500">{p.result}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10">
        <Link href={`/quote?service=${service.slug}`} className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700">
          Request Quote for {service.title}
        </Link>
      </div>
    </div>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const services = await prisma.service.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">Our Services</h1>
      <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-400">
        Every service is delivered with transparent milestones, dedicated project management, and full portal visibility.
      </p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {services.map((svc) => (
          <div key={svc.id} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xl font-bold">{svc.title}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{svc.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {svc.technologies.map((tech) => (
                <span key={tech} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium dark:bg-slate-800">
                  {tech}
                </span>
              ))}
            </div>
            <Link href={`/services/${svc.slug}`} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-blue-600">
              <span>View Details</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await prisma.portfolioProject.findUnique({ where: { slug } });
  if (!project || !project.published) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">{project.name}</h1>
      <p className="mt-4 text-slate-600 dark:text-slate-400">{project.description}</p>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border p-5 dark:border-slate-800">
          <h2 className="font-bold">Problem</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{project.problem}</p>
        </div>
        <div className="rounded-2xl border p-5 dark:border-slate-800">
          <h2 className="font-bold">Solution</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{project.solution}</p>
        </div>
        <div className="rounded-2xl border p-5 dark:border-slate-800">
          <h2 className="font-bold">Result</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{project.result}</p>
        </div>
      </div>
    </div>
  );
}

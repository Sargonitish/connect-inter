import { Star } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TestimonialsPage() {
  const items = await prisma.testimonial.findMany({
    where: { approved: true, allowPublish: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">Client Testimonials</h1>
      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed p-12 text-center text-sm text-slate-500">
          No client testimonials published yet. Approved client feedback appears here automatically.
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {items.map((t) => (
            <div key={t.id} className="rounded-2xl border bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex gap-1 text-amber-500">
                {Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}
              </div>
              <p className="mt-3 text-sm">&ldquo;{t.feedback}&rdquo;</p>
              <div className="mt-4 text-xs font-semibold">{t.clientName} {t.companyName ? `• ${t.companyName}` : ""}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

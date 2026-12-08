import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const faqs = await prisma.fAQ.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      {faqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}
      <h1 className="text-3xl font-bold">Frequently Asked Questions</h1>
      {faqs.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed p-10 text-center text-sm text-slate-500">
          No FAQs published yet. Add FAQs from the Super Admin Content Manager.
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {faqs.map((f) => (
            <div key={f.id} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-bold">{f.question}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{f.answer}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

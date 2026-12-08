import { InquiryForm } from "@/components/InquiryForm";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function QuotePage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const [{ service }, session, services] = await Promise.all([
    searchParams,
    auth(),
    prisma.service.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold">Request a Project Quote</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Share your requirements below. If you are signed in, your inquiry automatically links to your Client Portal.
      </p>
      <div className="mt-8">
        <InquiryForm
          services={services.map((s) => ({ slug: s.slug, title: s.title }))}
          defaultName={session?.user?.name || ""}
          defaultEmail={session?.user?.email || ""}
          defaultService={service || ""}
        />
      </div>
    </div>
  );
}

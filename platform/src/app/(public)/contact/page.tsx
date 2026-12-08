import { InquiryForm } from "@/components/InquiryForm";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const [settings, session, services] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    auth(),
    prisma.service.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold">Contact Us</h1>
      <div className="mt-8 grid gap-8 md:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="font-semibold">Email</div>
            <div className="text-slate-600 dark:text-slate-400">{settings?.email}</div>
          </div>
          {settings?.phone && (
            <div>
              <div className="font-semibold">Phone</div>
              <div className="text-slate-600 dark:text-slate-400">{settings.phone}</div>
            </div>
          )}
          {settings?.address && (
            <div>
              <div className="font-semibold">Address</div>
              <div className="text-slate-600 dark:text-slate-400">{settings.address}</div>
            </div>
          )}
        </div>
        <div className="md:col-span-2">
          <InquiryForm
            services={services.map((s) => ({ slug: s.slug, title: s.title }))}
            defaultName={session?.user?.name || ""}
            defaultEmail={session?.user?.email || ""}
          />
        </div>
      </div>
    </div>
  );
}

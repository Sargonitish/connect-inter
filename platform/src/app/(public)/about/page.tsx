import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [settings, team] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.teamMemberPublicProfile.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-16 sm:px-6">
      <div>
        <h1 className="text-4xl font-bold">About {settings?.companyName || "ApexForge Digital"}</h1>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">{settings?.valueProposition}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {[
          { title: "Our Mission", body: "Deliver reliable, maintainable software with transparent client and team collaboration." },
          { title: "Our Vision", body: "Unify lead intake, delivery execution, and ongoing support into one accountable platform." },
          { title: "Security & Quality", body: "Strict role-based access control, audit logging, and automated testing on every release." },
        ].map((card) => (
          <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-bold">{card.title}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{card.body}</p>
          </div>
        ))}
      </div>

      {team.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold">Leadership & Team</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {team.map((m) => (
              <div key={m.id} className="rounded-2xl border p-5 dark:border-slate-800">
                <div className="font-bold">{m.name}</div>
                <div className="text-xs text-blue-600">{m.role}</div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{m.bio}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

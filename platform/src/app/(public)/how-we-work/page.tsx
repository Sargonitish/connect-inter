import Link from "next/link";

const STAGES = [
  { step: "1. Discovery", desc: "Scope alignment, technical architecture, and milestone planning." },
  { step: "2. Design", desc: "Accessible UI/UX wireframes, design tokens, and interactive review." },
  { step: "3. Development", desc: "Iterative sprints with Kanban task tracking and weekly progress updates." },
  { step: "4. Testing", desc: "Automated unit, integration, security, and cross-device verification." },
  { step: "5. Launch & Support", desc: "Production deployment, monitoring, and ongoing support tickets." },
];

export default function HowWeWorkPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">How We Work</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Every project progresses through clear, client-visible stages in your portal.
      </p>
      <div className="mt-10 space-y-4">
        {STAGES.map((s) => (
          <div key={s.step} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold">{s.step}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{s.desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-10">
        <Link href="/quote" className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700">
          Start a Project
        </Link>
      </div>
    </div>
  );
}

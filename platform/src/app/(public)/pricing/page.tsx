import Link from "next/link";

const MODELS = [
  {
    name: "Fixed-Scope Milestone",
    desc: "Ideal for well-defined websites, MVPs, and automation workflows with clear deliverables.",
    points: ["Defined scope & quote upfront", "Milestone-based billing", "Full portal visibility"],
  },
  {
    name: "Dedicated Product Pod",
    desc: "Cross-functional engineers and designers embedded with your team on a monthly cadence.",
    points: ["Weekly sprint reviews", "Kanban task priority control", "Flexible roadmap"],
  },
  {
    name: "Retainer & Support",
    desc: "Ongoing SLA-backed maintenance, security patching, and incremental enhancements.",
    points: ["Dedicated support tickets", "Performance monitoring", "Priority turnaround"],
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-bold">Pricing & Engagement Models</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        Choose an engagement structure that fits your roadmap and budget.
      </p>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {MODELS.map((m) => (
          <div key={m.name} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h2 className="text-xl font-bold">{m.name}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{m.desc}</p>
              <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {m.points.map((pt) => <li key={pt}>• {pt}</li>)}
              </ul>
            </div>
            <Link href="/quote" className="mt-6 block rounded-xl bg-blue-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-blue-700">
              Request Custom Quote
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

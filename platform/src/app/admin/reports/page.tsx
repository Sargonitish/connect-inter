"use client";

import { useEffect, useState } from "react";

export default function AdminReportsPage() {
  const [report, setReport] = useState<{
    conversionRate: number;
    tasksCompleted: number;
    totalTasks: number;
    leadsByStatus: Record<string, number>;
    projectsByStage: Record<string, number>;
  } | null>(null);

  useEffect(() => {
    fetch("/api/admin/reports").then((r) => r.json()).then(setReport);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Reports & CSV Export</h1>
        <a href="/api/admin/reports?format=csv" className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white">
          Export CSV
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Lead Conversion Rate</div>
          <div className="mt-2 text-2xl font-bold">{report?.conversionRate ?? 0}%</div>
        </div>
        <div className="rounded-2xl border bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Tasks Completed</div>
          <div className="mt-2 text-2xl font-bold">{report?.tasksCompleted ?? 0} / {report?.totalTasks ?? 0}</div>
        </div>
      </div>
    </div>
  );
}

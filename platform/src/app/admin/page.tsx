"use client";

import { useEffect, useState } from "react";

interface Overview {
  newLeads: number;
  activeProjects: number;
  overdueTasks: number;
  openTickets: number;
  totalRevenue: number;
  staffCount: number;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<Overview | null>(null);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  const cards = [
    { label: "New Leads", value: data?.newLeads ?? "—" },
    { label: "Active Projects", value: data?.activeProjects ?? "—" },
    { label: "Overdue Tasks", value: data?.overdueTasks ?? "—" },
    { label: "Open Tickets", value: data?.openTickets ?? "—" },
    { label: "Active Staff", value: data?.staffCount ?? "—" },
    { label: "Revenue (Paid)", value: data ? `$${data.totalRevenue.toLocaleString()}` : "—" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Executive Overview</h1>
        <p className="text-sm text-slate-500">Live metrics from PostgreSQL across leads, delivery, and finance.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs font-medium text-slate-500">{c.label}</div>
            <div className="mt-2 text-2xl font-bold">{c.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

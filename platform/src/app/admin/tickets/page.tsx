"use client";

import { useEffect, useState } from "react";

interface Ticket {
  id: string;
  subject: string;
  description: string;
  priority: string;
  status: string;
  project: { title: string };
}

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const load = () => fetch("/api/admin/tickets").then((r) => r.json()).then((d) => setTickets(d.items || []));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    await fetch("/api/admin/tickets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Support Tickets</h1>
      {tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center text-sm text-slate-500">No support tickets yet.</div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-2xl border bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <div className="font-bold">{t.subject}</div>
                <div className="text-xs text-slate-500">{t.project.title} • {t.priority}</div>
              </div>
              <select value={t.status} onChange={(e) => updateStatus(t.id, e.target.value)} className="rounded-lg border px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950">
                {["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

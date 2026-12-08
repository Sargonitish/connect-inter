"use client";

import { useEffect, useState } from "react";

interface AuditEntry {
  id: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  createdAt: string;
  actor?: { email: string; role: string } | null;
}

export default function AdminSettingsPage() {
  const [logs, setLogs] = useState<AuditEntry[]>([]);

  useEffect(() => {
    fetch("/api/admin/audit-logs").then((r) => r.json()).then((d) => setLogs(d.items || []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Audit Log & System Settings</h1>
      <div className="overflow-x-auto rounded-2xl border bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-xs">
          <thead className="border-b bg-slate-50 uppercase dark:border-slate-800 dark:bg-slate-950">
            <tr>
              <th className="p-3">Time</th>
              <th className="p-3">Actor</th>
              <th className="p-3">Action</th>
              <th className="p-3">Resource</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-b dark:border-slate-800">
                <td className="p-3">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="p-3">{l.actor?.email || "Public/System"}</td>
                <td className="p-3 font-semibold">{l.action}</td>
                <td className="p-3">{l.resourceType} {l.resourceId || ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

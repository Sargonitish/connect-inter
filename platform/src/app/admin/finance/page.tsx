"use client";

import { useEffect, useState } from "react";

interface Invoice {
  id: string;
  invoiceNumber: string;
  amount: string;
  status: string;
  project: { title: string };
}

export default function AdminFinancePage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const load = () => fetch("/api/admin/finance").then((r) => r.json()).then((d) => setInvoices(d.items || []));
  useEffect(() => { load(); }, []);

  const markStatus = async (id: string, status: string) => {
    await fetch("/api/admin/finance", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Finance & Invoices</h1>
      <div className="overflow-x-auto rounded-2xl border bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase dark:border-slate-800 dark:bg-slate-950">
            <tr>
              <th className="p-3">Invoice #</th>
              <th className="p-3">Project</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr><td colSpan={5} className="p-6 text-center text-slate-500">No invoices created yet.</td></tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="border-b dark:border-slate-800">
                  <td className="p-3 font-mono">{inv.invoiceNumber}</td>
                  <td className="p-3">{inv.project.title}</td>
                  <td className="p-3">${inv.amount}</td>
                  <td className="p-3">{inv.status}</td>
                  <td className="p-3">
                    {inv.status !== "PAID" && (
                      <button type="button" onClick={() => markStatus(inv.id, "PAID")} className="rounded bg-emerald-600 px-2.5 py-1 text-xs text-white">
                        Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

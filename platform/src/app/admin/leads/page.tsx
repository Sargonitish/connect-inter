"use client";

import { useEffect, useState } from "react";

interface Lead {
  id: string;
  name: string;
  email: string;
  company?: string;
  serviceSlug: string;
  description: string;
  status: string;
  project?: { id: string; title: string } | null;
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [quoteAmounts, setQuoteAmounts] = useState<Record<string, string>>({});

  const load = () =>
    fetch("/api/admin/leads")
      .then((r) => r.json())
      .then((d) => setLeads(d.items || []));

  useEffect(() => {
    load();
  }, []);

  const sendQuote = async (lead: Lead) => {
    const amount = Number(quoteAmounts[lead.id] || 0);
    if (!amount) return;
    await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: lead.id,
        quoteAmount: amount,
        quoteScope: `Custom quote for ${lead.serviceSlug}`,
      }),
    });
    load();
  };

  const convertLead = async (id: string) => {
    await fetch(`/api/admin/leads/${id}/convert`, { method: "POST" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Leads & Quotes Pipeline</h1>
      <div className="space-y-4">
        {leads.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-10 text-center text-sm text-slate-500">
            No leads yet. Submissions from `/quote` or `/contact` appear here immediately.
          </div>
        ) : (
          leads.map((l) => (
            <div key={l.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="font-bold">{l.name} ({l.email})</div>
                  <div className="text-xs text-slate-500">{l.company || "Individual"} • {l.serviceSlug} • Status: <strong>{l.status}</strong></div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{l.description}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    placeholder="Quote $"
                    value={quoteAmounts[l.id] || ""}
                    onChange={(e) => setQuoteAmounts({ ...quoteAmounts, [l.id]: e.target.value })}
                    className="w-28 rounded-lg border px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <button type="button" onClick={() => sendQuote(l)} className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white">
                    Send Quote
                  </button>
                  {!l.project && (
                    <button type="button" onClick={() => convertLead(l.id)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">
                      Convert to Project
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

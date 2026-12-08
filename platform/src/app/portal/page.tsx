"use client";

import { useEffect, useState } from "react";

interface PortalData {
  profile: { companyName?: string; phone?: string; deletionRequestedAt?: string } | null;
  inquiries: { id: string; serviceSlug: string; status: string; createdAt: string; quotes: { id: string; amount: string; scope: string }[] }[];
  projects: {
    id: string;
    title: string;
    stage: string;
    progressPercent: number;
    projectManager?: { name: string | null; email: string } | null;
    updates: { id: string; title: string; body: string; createdAt: string }[];
    files: { id: string; fileName: string; downloadUrl: string }[];
  }[];
  invoices: { id: string; invoiceNumber: string; amount: string; status: string; project: { title: string } }[];
  tickets: { id: string; subject: string; status: string; project: { title: string } }[];
}

export default function ClientPortalPage() {
  const [data, setData] = useState<PortalData | null>(null);
  const [comment, setComment] = useState("");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketDesc, setTicketDesc] = useState("");

  const load = () => fetch("/api/portal").then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const postAction = async (body: Record<string, unknown>) => {
    await fetch("/api/portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    load();
  };

  const requestDeletion = async () => {
    await fetch("/api/portal", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestDeletion: true }),
    });
    load();
  };

  if (!data) return <div className="text-sm text-slate-500">Loading your portal...</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Client Dashboard</h1>

      {/* Inquiries & Quotes */}
      <section className="rounded-2xl border bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold">My Inquiries & Quotes</h2>
        {data.inquiries.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No inquiries submitted yet.</p>
        ) : (
          <div className="mt-3 space-y-2 text-sm">
            {data.inquiries.map((inq) => (
              <div key={inq.id} className="rounded-xl border p-3 dark:border-slate-800">
                <div className="font-semibold">{inq.serviceSlug} — {inq.status}</div>
                {inq.quotes.map((q) => (
                  <div key={q.id} className="mt-1 text-xs text-blue-600">Quote: ${q.amount} — {q.scope}</div>
                ))}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Projects */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold">My Projects</h2>
        {data.projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-slate-500">
            No active projects yet.
          </div>
        ) : (
          data.projects.map((p) => (
            <div key={p.id} className="space-y-4 rounded-2xl border bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold">{p.title}</h3>
                  <div className="text-xs text-slate-500">
                    Stage: <strong>{p.stage}</strong> • PM: {p.projectManager?.name || p.projectManager?.email || "Assigned"}
                  </div>
                </div>
                <span className="text-sm font-bold text-blue-600">{p.progressPercent}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className="h-full bg-blue-600" style={{ width: `${p.progressPercent}%` }} />
              </div>

              {p.updates.length > 0 && (
                <div>
                  <div className="text-xs font-semibold">Client-Visible Updates</div>
                  {p.updates.map((u) => (
                    <div key={u.id} className="mt-1 rounded bg-slate-50 p-2 text-xs dark:bg-slate-950">
                      <strong>{u.title}</strong>: {u.body}
                    </div>
                  ))}
                </div>
              )}

              {p.files.length > 0 && (
                <div>
                  <div className="text-xs font-semibold">Private Deliverables & Documents (Signed URLs)</div>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {p.files.map((f) => (
                      <a key={f.id} href={f.downloadUrl} className="rounded border px-2.5 py-1 text-xs text-blue-600 hover:underline">
                        {f.fileName}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Message your project manager..."
                  className="flex-1 rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <button
                  type="button"
                  onClick={() => { if (comment.trim()) { postAction({ action: "comment", projectId: p.id, text: comment }); setComment(""); } }}
                  className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Send
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Support Tickets */}
      {data.projects.length > 0 && (
        <section className="rounded-2xl border bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">Support Tickets</h2>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} placeholder="Ticket subject" className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
            <input value={ticketDesc} onChange={(e) => setTicketDesc(e.target.value)} placeholder="Describe issue or change request..." className="flex-1 rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
            <button
              type="button"
              onClick={() => {
                if (ticketSubject && ticketDesc.length >= 10) {
                  postAction({ action: "ticket", projectId: data.projects[0].id, subject: ticketSubject, description: ticketDesc });
                  setTicketSubject("");
                  setTicketDesc("");
                }
              }}
              className="rounded-lg bg-slate-800 px-4 py-1.5 text-xs font-semibold text-white"
            >
              Open Ticket
            </button>
          </div>
        </section>
      )}

      {/* Privacy / Data Deletion */}
      <section className="rounded-2xl border bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold">Privacy & Data Rights (DPDP / GDPR)</h2>
        {data.profile?.deletionRequestedAt ? (
          <p className="mt-1 text-xs text-amber-600">Account deletion request submitted on {new Date(data.profile.deletionRequestedAt).toLocaleDateString()}.</p>
        ) : (
          <button type="button" onClick={requestDeletion} className="mt-2 rounded border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600">
            Request Account & Data Deletion
          </button>
        )}
      </section>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

export default function AdminContentPage() {
  const [settings, setSettings] = useState({
    companyName: "",
    tagline: "",
    valueProposition: "",
    email: "",
    phone: "",
    whatsapp: "",
  });
  const [testimonials, setTestimonials] = useState<{ id: string; clientName: string; feedback: string; approved: boolean }[]>([]);
  const [saved, setSaved] = useState(false);

  const load = () => {
    fetch("/api/admin/content")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setSettings(d.settings);
        setTestimonials(d.testimonials || []);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "settings", data: settings }),
    });
    setSaved(true);
  };

  const toggleTestimonial = async (id: string, approved: boolean) => {
    await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "testimonial_approve", data: { id, approved } }),
    });
    load();
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Website Content Management (CMS)</h1>

      <form onSubmit={saveSettings} className="space-y-4 rounded-2xl border bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold">Site Settings & Branding</h2>
        {saved && <div className="rounded bg-emerald-50 p-2 text-xs text-emerald-700">Saved to PostgreSQL!</div>}
        <div className="grid gap-4 sm:grid-cols-2">
          <input value={settings.companyName || ""} onChange={(e) => setSettings({ ...settings, companyName: e.target.value })} placeholder="Company Name" className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          <input value={settings.tagline || ""} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} placeholder="Tagline" className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          <input value={settings.email || ""} onChange={(e) => setSettings({ ...settings, email: e.target.value })} placeholder="Contact Email" className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
          <input value={settings.whatsapp || ""} onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })} placeholder="WhatsApp Number" className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
        </div>
        <textarea rows={2} value={settings.valueProposition || ""} onChange={(e) => setSettings({ ...settings, valueProposition: e.target.value })} placeholder="Value Proposition" className="w-full rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
        <button type="submit" className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white">Save Site Settings</button>
      </form>

      <div className="rounded-2xl border bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold">Client Feedback & Testimonial Approval</h2>
        <div className="mt-4 space-y-3">
          {testimonials.length === 0 ? (
            <p className="text-sm text-slate-500">No client feedback submitted yet.</p>
          ) : (
            testimonials.map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-xl border p-3 text-sm dark:border-slate-800">
                <div>
                  <div className="font-semibold">{t.clientName}</div>
                  <div className="text-xs text-slate-500">{t.feedback}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleTestimonial(t.id, !t.approved)}
                  className={`rounded px-3 py-1 text-xs font-semibold ${t.approved ? "bg-emerald-100 text-emerald-700" : "bg-slate-100"}`}
                >
                  {t.approved ? "Published" : "Approve"}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

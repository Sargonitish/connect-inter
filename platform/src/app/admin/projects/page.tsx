"use client";

import { useEffect, useState } from "react";

interface Staff {
  id: string;
  name: string | null;
  email: string;
  role: string;
}

interface ProjectUpdate {
  id: string;
  title: string;
  visibleToClient: boolean;
  requestedForClient: boolean;
}

interface Project {
  id: string;
  title: string;
  stage: string;
  progressPercent: number;
  clientProfile: { user: { name: string | null; email: string } };
  assignments: { user: { id: string; name: string | null; email: string } }[];
  updates: ProjectUpdate[];
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);

  const load = () => {
    fetch("/api/admin/projects").then((r) => r.json()).then((d) => setProjects(d.items || []));
    fetch("/api/admin/team").then((r) => r.json()).then((d) => setStaff(d.items || []));
  };

  useEffect(() => {
    load();
  }, []);

  const updateProject = async (payload: Record<string, unknown>) => {
    await fetch("/api/admin/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Projects & Team Assignment</h1>
      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center text-sm text-slate-500">
          No active projects yet. Convert a lead from Leads & Quotes to create a project.
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((p) => (
            <div key={p.id} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold">{p.title}</h2>
                  <div className="text-xs text-slate-500">Client: {p.clientProfile.user.name || p.clientProfile.user.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={p.stage}
                    onChange={(e) => updateProject({ id: p.id, stage: e.target.value })}
                    className="rounded-lg border px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                  >
                    {["DISCOVERY", "DESIGN", "DEVELOPMENT", "TESTING", "LIVE", "SUPPORT"].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    defaultValue={p.progressPercent}
                    onBlur={(e) => updateProject({ id: p.id, progressPercent: Number(e.target.value) })}
                    className="w-20 rounded-lg border px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div className="border-t pt-3 dark:border-slate-800">
                <div className="mb-2 text-xs font-semibold">Assign Team Members (notifies via email & in-app):</div>
                <div className="flex flex-wrap gap-2">
                  {staff.map((s) => {
                    const assigned = p.assignments.some((a) => a.user.id === s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          const current = p.assignments.map((a) => a.user.id);
                          const next = assigned ? current.filter((x) => x !== s.id) : [...current, s.id];
                          updateProject({ id: p.id, assignUserIds: next });
                        }}
                        className={`rounded-full border px-3 py-1 text-xs ${
                          assigned ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-300"
                        }`}
                      >
                        {s.name || s.email} ({s.role})
                      </button>
                    );
                  })}
                </div>
              </div>

              {p.updates.length > 0 && (
                <div className="border-t pt-3 dark:border-slate-800">
                  <div className="mb-2 text-xs font-semibold">Progress Updates (Toggle Client Visibility):</div>
                  <div className="space-y-2">
                    {p.updates.map((u) => (
                      <div key={u.id} className="flex items-center justify-between text-xs">
                        <span>{u.title} {u.requestedForClient && !u.visibleToClient ? "(Approval requested)" : ""}</span>
                        <button
                          type="button"
                          onClick={() => updateProject({ id: p.id, updateId: u.id, visibleToClient: !u.visibleToClient })}
                          className={`rounded px-2.5 py-1 font-semibold ${
                            u.visibleToClient ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {u.visibleToClient ? "Visible to Client" : "Internal Only"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

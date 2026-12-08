"use client";

import { useEffect, useState } from "react";

interface EmployeeData {
  projects: { id: string; title: string; stage: string; description: string }[];
  tasks: { id: string; title: string; status: string; priority: string; project: { title: string } }[];
  timeLogs: { id: string; hours: string; workDate: string; task: { title: string } }[];
  leaveRequests: { id: string; startDate: string; endDate: string; status: string; reason: string }[];
}

export default function EmployeePortalPage() {
  const [data, setData] = useState<EmployeeData | null>(null);
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateBody, setUpdateBody] = useState("");
  const [requestVisible, setRequestVisible] = useState(false);

  const load = () => fetch("/api/employee").then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const moveTask = async (taskId: string, status: string) => {
    await fetch("/api/employee", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, status }),
    });
    load();
  };

  const submitUpdate = async (projectId: string) => {
    if (!updateTitle || updateBody.length < 5) return;
    await fetch("/api/employee", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "progress_update",
        projectId,
        title: updateTitle,
        content: updateBody,
        requestClientVisibility: requestVisible,
      }),
    });
    setUpdateTitle("");
    setUpdateBody("");
    setRequestVisible(false);
    load();
  };

  if (!data) return <div className="text-sm text-slate-500">Loading workspace...</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Employee Workspace</h1>

      <section className="rounded-2xl border bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold">Assigned Projects</h2>
        {data.projects.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No projects assigned to you yet.</p>
        ) : (
          <div className="mt-3 space-y-4">
            {data.projects.map((p) => (
              <div key={p.id} className="rounded-xl border p-4 dark:border-slate-800">
                <div className="font-bold">{p.title} ({p.stage})</div>
                <p className="mt-1 text-xs text-slate-500">{p.description}</p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input value={updateTitle} onChange={(e) => setUpdateTitle(e.target.value)} placeholder="Progress update title" className="rounded border px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
                  <input value={updateBody} onChange={(e) => setUpdateBody(e.target.value)} placeholder="Summary..." className="flex-1 rounded border px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
                  <label className="flex items-center gap-1.5 text-xs">
                    <input type="checkbox" checked={requestVisible} onChange={(e) => setRequestVisible(e.target.checked)} />
                    <span>Send for manager approval</span>
                  </label>
                  <button type="button" onClick={() => submitUpdate(p.id)} className="rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">
                    Post Update
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">My Kanban Tasks</h2>
        <div className="grid gap-4 md:grid-cols-4">
          {["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"].map((col) => (
            <div key={col} className="rounded-2xl border bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 text-xs font-bold uppercase text-slate-500">{col.replace("_", " ")}</div>
              <div className="space-y-2">
                {data.tasks.filter((t) => t.status === col).map((t) => (
                  <div key={t.id} className="rounded-xl border p-3 text-xs dark:border-slate-800">
                    <div className="font-semibold">{t.title}</div>
                    <div className="text-slate-500">{t.project.title} • {t.priority}</div>
                    <select value={t.status} onChange={(e) => moveTask(t.id, e.target.value)} className="mt-2 w-full rounded border px-2 py-1 dark:border-slate-700 dark:bg-slate-950">
                      {["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

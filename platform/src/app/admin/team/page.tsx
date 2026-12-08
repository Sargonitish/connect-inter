"use client";

import { useEffect, useState } from "react";

interface StaffMember {
  id: string;
  name: string | null;
  email: string;
  role: string;
  status: string;
  _count: { assignments: number; assignedTasks: number };
}

export default function AdminTeamPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "EMPLOYEE", department: "", jobTitle: "" });

  const load = () => fetch("/api/admin/team").then((r) => r.json()).then((d) => setStaff(d.items || []));
  useEffect(() => { load(); }, []);

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ name: "", email: "", password: "", role: "EMPLOYEE", department: "", jobTitle: "" });
    load();
  };

  const toggleStatus = async (s: StaffMember) => {
    await fetch("/api/admin/team", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: s.id, status: s.status === "ACTIVE" ? "DEACTIVATED" : "ACTIVE" }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Team & Workload Management</h1>

      <form onSubmit={invite} className="grid gap-3 rounded-2xl border bg-white p-5 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
        <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
        <input required type="email" placeholder="Work Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
        <input required type="password" placeholder="Initial Password (8+)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950">
          <option value="EMPLOYEE">EMPLOYEE</option>
          <option value="MANAGER">MANAGER</option>
        </select>
        <input placeholder="Job Title" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" />
        <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Create Staff Account</button>
      </form>

      <div className="overflow-x-auto rounded-2xl border bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase dark:border-slate-800 dark:bg-slate-950">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3">Workload</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id} className="border-b dark:border-slate-800">
                <td className="p-3 font-medium">{s.name || "—"}</td>
                <td className="p-3">{s.email}</td>
                <td className="p-3">{s.role}</td>
                <td className="p-3">{s._count.assignments} projects / {s._count.assignedTasks} tasks</td>
                <td className="p-3">{s.status}</td>
                <td className="p-3">
                  {s.role !== "SUPER_ADMIN" && (
                    <button type="button" onClick={() => toggleStatus(s)} className="rounded border px-2.5 py-1 text-xs">
                      {s.status === "ACTIVE" ? "Deactivate" : "Reactivate"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

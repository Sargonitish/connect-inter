import { UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN, UserRole.MANAGER]);
  if (error || !session) return error!;

  const format = req.nextUrl.searchParams.get("format");
  const [leads, projects, tasks] = await Promise.all([
    prisma.lead.findMany({ select: { id: true, serviceSlug: true, source: true, status: true, createdAt: true } }),
    prisma.project.findMany({ select: { id: true, stage: true, budget: true, title: true } }),
    prisma.task.findMany({ select: { id: true, status: true, assigneeId: true } }),
  ]);

  if (format === "csv") {
    const header = "type,id,status_or_stage,label\n";
    const rows = [
      ...leads.map((l) => `lead,${l.id},${l.status},${l.serviceSlug}`),
      ...projects.map((p) => `project,${p.id},${p.stage},"${p.title.replace(/"/g, '""')}"`),
    ].join("\n");
    return new NextResponse(header + rows, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="apexforge-report.csv"',
      },
    });
  }

  const totalLeads = leads.length;
  const converted = leads.filter((l) => l.status === "ACCEPTED").length;

  return NextResponse.json({
    leadsByStatus: leads.reduce<Record<string, number>>((acc, l) => {
      acc[l.status] = (acc[l.status] || 0) + 1;
      return acc;
    }, {}),
    conversionRate: totalLeads ? Math.round((converted / totalLeads) * 100) : 0,
    projectsByStage: projects.reduce<Record<string, number>>((acc, p) => {
      acc[p.stage] = (acc[p.stage] || 0) + 1;
      return acc;
    }, {}),
    tasksCompleted: tasks.filter((t) => t.status === "DONE").length,
    totalTasks: tasks.length,
  });
}

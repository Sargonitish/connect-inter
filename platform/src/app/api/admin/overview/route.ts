import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/rbac";

export async function GET() {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN, UserRole.MANAGER]);
  if (error || !session) return error!;

  const isManagerOnly = session.user.role === UserRole.MANAGER;
  const projectScope = isManagerOnly
    ? { OR: [{ projectManagerId: session.user.id }, { assignments: { some: { userId: session.user.id } } }] }
    : {};

  const [newLeads, activeProjects, overdueTasks, openTickets, paidInvoices, staffCount] =
    await Promise.all([
      prisma.lead.count({ where: { status: "RECEIVED" } }),
      prisma.project.count({ where: projectScope }),
      prisma.task.count({
        where: {
          project: projectScope,
          status: { not: "DONE" },
          dueDate: { lt: new Date() },
        },
      }),
      prisma.supportTicket.count({ where: { project: projectScope, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
      session.user.role === UserRole.SUPER_ADMIN
        ? prisma.invoice.aggregate({ where: { status: "PAID" }, _sum: { amount: true } })
        : Promise.resolve({ _sum: { amount: null } }),
      prisma.user.count({ where: { role: { in: ["EMPLOYEE", "MANAGER"] }, status: "ACTIVE" } }),
    ]);

  return NextResponse.json({
    newLeads,
    activeProjects,
    overdueTasks,
    openTickets,
    totalRevenue: Number(paidInvoices._sum.amount ?? 0),
    staffCount,
  });
}

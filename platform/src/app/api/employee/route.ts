import { TaskStatus, UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canAccessProject, requireSession } from "@/lib/rbac";

export async function GET() {
  const { session, error } = await requireSession([
    UserRole.EMPLOYEE,
    UserRole.MANAGER,
    UserRole.SUPER_ADMIN,
  ]);
  if (error || !session) return error!;

  const userId = session.user.id;
  const [assignments, tasks, timeLogs, leaveRequests, profile] = await Promise.all([
    prisma.projectAssignment.findMany({
      where: { userId },
      include: {
        project: {
          include: {
            projectManager: { select: { name: true, email: true } },
            milestones: true,
            updates: { orderBy: { createdAt: "desc" }, take: 5 },
          },
        },
      },
    }),
    prisma.task.findMany({
      where: { assigneeId: userId },
      orderBy: { dueDate: "asc" },
      include: { project: { select: { title: true } } },
    }),
    prisma.timeLog.findMany({
      where: { userId },
      orderBy: { workDate: "desc" },
      take: 25,
      include: { task: { select: { title: true } } },
    }),
    prisma.leaveRequest.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.employeeProfile.findUnique({ where: { userId } }),
  ]);

  return NextResponse.json({
    projects: assignments.map((a) => a.project),
    tasks,
    timeLogs,
    leaveRequests,
    profile,
  });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireSession([
    UserRole.EMPLOYEE,
    UserRole.MANAGER,
    UserRole.SUPER_ADMIN,
  ]);
  if (error || !session) return error!;

  const body = await req.json();
  const action = body?.action as string;

  if (action === "log_time") {
    const { taskId, hours, workDate, note } = z
      .object({
        taskId: z.string(),
        hours: z.number().positive().max(24),
        workDate: z.string(),
        note: z.string().optional(),
      })
      .parse(body);
    const log = await prisma.timeLog.create({
      data: {
        taskId,
        userId: session.user.id,
        hours,
        workDate: new Date(workDate),
        note,
      },
    });
    return NextResponse.json({ log }, { status: 201 });
  }

  if (action === "progress_update") {
    const { projectId, title, content, requestClientVisibility } = z
      .object({
        projectId: z.string(),
        title: z.string().min(3),
        content: z.string().min(5),
        requestClientVisibility: z.boolean().default(false),
      })
      .parse(body);

    if (!(await canAccessProject(session.user.id, session.user.role, projectId))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const update = await prisma.progressUpdate.create({
      data: {
        projectId,
        authorId: session.user.id,
        title,
        body: content,
        requestedForClient: requestClientVisibility,
        visibleToClient: false,
      },
    });
    return NextResponse.json({ update }, { status: 201 });
  }

  if (action === "leave_request") {
    const { startDate, endDate, reason } = z
      .object({ startDate: z.string(), endDate: z.string(), reason: z.string().min(5) })
      .parse(body);
    const leave = await prisma.leaveRequest.create({
      data: {
        userId: session.user.id,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        reason,
      },
    });
    return NextResponse.json({ leave }, { status: 201 });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireSession([
    UserRole.EMPLOYEE,
    UserRole.MANAGER,
    UserRole.SUPER_ADMIN,
  ]);
  if (error || !session) return error!;

  const { taskId, status } = z
    .object({ taskId: z.string(), status: z.nativeEnum(TaskStatus) })
    .parse(await req.json());

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  if (session.user.role === UserRole.EMPLOYEE && task.assigneeId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.task.update({ where: { id: taskId }, data: { status } });
  return NextResponse.json({ task: updated });
}

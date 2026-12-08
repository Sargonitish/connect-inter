import { ProjectStage, UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canAccessProject, notifyUsers, recordAuditLog, requireSession } from "@/lib/rbac";

const createProjectSchema = z.object({
  clientProfileId: z.string(),
  title: z.string().min(3).max(200),
  serviceType: z.string().min(2),
  description: z.string().min(10),
  budget: z.number().positive().optional(),
  projectManagerId: z.string().optional(),
});

const patchProjectSchema = z.object({
  id: z.string(),
  stage: z.nativeEnum(ProjectStage).optional(),
  progressPercent: z.number().int().min(0).max(100).optional(),
  internalNotes: z.string().optional(),
  projectManagerId: z.string().nullable().optional(),
  assignUserIds: z.array(z.string()).optional(),
  updateId: z.string().optional(),
  visibleToClient: z.boolean().optional(),
});

export async function GET() {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN, UserRole.MANAGER]);
  if (error || !session) return error!;

  const where =
    session.user.role === UserRole.MANAGER
      ? { OR: [{ projectManagerId: session.user.id }, { assignments: { some: { userId: session.user.id } } }] }
      : {};

  const projects = await prisma.project.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      clientProfile: { include: { user: { select: { name: true, email: true } } } },
      projectManager: { select: { id: true, name: true, email: true } },
      assignments: { include: { user: { select: { id: true, name: true, email: true } } } },
      updates: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });

  return NextResponse.json({ items: projects });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN, UserRole.MANAGER]);
  if (error || !session) return error!;

  const parsed = createProjectSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid project payload" }, { status: 422 });
  }

  const project = await prisma.project.create({
    data: {
      ...parsed.data,
      projectManagerId: parsed.data.projectManagerId ?? session.user.id,
    },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "PROJECT_CREATED",
    resourceType: "Project",
    resourceId: project.id,
  });

  return NextResponse.json({ project }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN, UserRole.MANAGER]);
  if (error || !session) return error!;

  const parsed = patchProjectSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 422 });
  }

  const { id, stage, progressPercent, internalNotes, projectManagerId, assignUserIds, updateId, visibleToClient } =
    parsed.data;

  const allowed = await canAccessProject(session.user.id, session.user.role, id);
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  if (updateId && visibleToClient !== undefined) {
    const upd = await prisma.progressUpdate.update({
      where: { id: updateId },
      data: {
        visibleToClient,
        approvedById: visibleToClient ? session.user.id : null,
        approvedAt: visibleToClient ? new Date() : null,
      },
      include: { project: { include: { clientProfile: true } } },
    });
    if (visibleToClient) {
      await notifyUsers({
        userIds: [upd.project.clientProfile.userId],
        type: "CLIENT_UPDATE",
        title: `Project update: ${upd.project.title}`,
        message: upd.title,
        link: `/portal/projects/${upd.projectId}`,
        sendMail: true,
      });
    }
    return NextResponse.json({ update: upd });
  }

  const project = await prisma.project.update({
    where: { id },
    data: {
      ...(stage ? { stage } : {}),
      ...(progressPercent !== undefined ? { progressPercent } : {}),
      ...(internalNotes !== undefined ? { internalNotes } : {}),
      ...(projectManagerId !== undefined ? { projectManagerId } : {}),
    },
  });

  if (assignUserIds) {
    await prisma.projectAssignment.deleteMany({ where: { projectId: id } });
    if (assignUserIds.length) {
      await prisma.projectAssignment.createMany({
        data: assignUserIds.map((userId) => ({
          projectId: id,
          userId,
          roleInProject: "Team Member",
          allocationPercent: 50,
        })),
      });
      await notifyUsers({
        userIds: assignUserIds,
        type: "PROJECT_ASSIGNED",
        title: `Assigned to project: ${project.title}`,
        message: `You have been assigned to ${project.title}.`,
        link: `/employee/projects/${project.id}`,
        sendMail: true,
      });
    }
  }

  await recordAuditLog({
    actorId: session.user.id,
    action: "PROJECT_UPDATED",
    resourceType: "Project",
    resourceId: project.id,
  });

  return NextResponse.json({ project });
}

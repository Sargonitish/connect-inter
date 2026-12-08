import { Prisma, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

export async function requireSession(allowedRoles?: UserRole[]) {
  const session = await auth();
  if (!session?.user?.id || !session.user.role) {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return {
      session: null,
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return { session, error: null };
}

export async function canAccessProject(userId: string, role: UserRole, projectId: string): Promise<boolean> {
  if (role === UserRole.SUPER_ADMIN) return true;
  if (role === UserRole.MANAGER) {
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [{ projectManagerId: userId }, { assignments: { some: { userId } } }],
      },
      select: { id: true },
    });
    return Boolean(project);
  }
  if (role === UserRole.EMPLOYEE) {
    const assignment = await prisma.projectAssignment.findUnique({
      where: { projectId_userId: { projectId, userId } },
      select: { id: true },
    });
    return Boolean(assignment);
  }
  if (role === UserRole.CLIENT) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, clientProfile: { userId } },
      select: { id: true },
    });
    return Boolean(project);
  }
  return false;
}

export async function recordAuditLog(params: {
  actorId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string | null;
}) {
  await prisma.auditLog.create({
    data: {
      actorId: params.actorId ?? null,
      action: params.action,
      resourceType: params.resourceType,
      resourceId: params.resourceId ?? null,
      metadata: params.metadata,
      ipAddress: params.ipAddress ?? null,
    },
  });
}

export async function notifyUsers(params: {
  userIds: string[];
  type: string;
  title: string;
  message: string;
  link?: string;
  sendMail?: boolean;
}) {
  if (!params.userIds.length) return;
  await prisma.notification.createMany({
    data: params.userIds.map((userId) => ({
      userId,
      type: params.type,
      title: params.title,
      message: params.message,
      link: params.link,
    })),
  });

  if (params.sendMail) {
    const users = await prisma.user.findMany({
      where: { id: { in: params.userIds }, status: "ACTIVE" },
      select: { email: true },
    });
    if (users.length) {
      await sendEmail({
        to: users.map((u) => u.email),
        subject: params.title,
        html: `<p>${params.message}</p>${params.link ? `<p><a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}${params.link}">View in portal</a></p>` : ""}`,
      }).catch(() => {});
    }
  }
}

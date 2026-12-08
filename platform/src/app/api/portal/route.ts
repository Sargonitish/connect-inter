import { Priority, UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { canAccessProject, recordAuditLog, requireSession } from "@/lib/rbac";
import { createSignedFileUrl } from "@/lib/storage";

export async function GET() {
  const { session, error } = await requireSession([UserRole.CLIENT]);
  if (error || !session) return error!;

  const userId = session.user.id;
  const profile = await prisma.clientProfile.findUnique({ where: { userId } });

  const [inquiries, projects, invoices, tickets] = await Promise.all([
    prisma.lead.findMany({
      where: { OR: [{ userId }, { email: session.user.email }] },
      orderBy: { createdAt: "desc" },
      include: { quotes: true, messages: { where: { visibleToClient: true }, orderBy: { createdAt: "asc" } } },
    }),
    profile
      ? prisma.project.findMany({
          where: { clientProfileId: profile.id },
          orderBy: { updatedAt: "desc" },
          include: {
            projectManager: { select: { name: true, email: true } },
            milestones: { orderBy: { dueDate: "asc" } },
            updates: { where: { visibleToClient: true }, orderBy: { createdAt: "desc" } },
            messages: {
              where: { visibleToClient: true },
              orderBy: { createdAt: "asc" },
              include: { author: { select: { name: true, role: true } } },
            },
            files: { where: { visibility: "CLIENT_VISIBLE" }, orderBy: { createdAt: "desc" } },
          },
        })
      : [],
    profile
      ? prisma.invoice.findMany({
          where: { clientProfileId: profile.id },
          orderBy: { createdAt: "desc" },
          include: { project: { select: { title: true } } },
        })
      : [],
    prisma.supportTicket.findMany({
      where: { createdById: userId },
      orderBy: { createdAt: "desc" },
      include: { project: { select: { title: true } } },
    }),
  ]);

  const projectsWithSignedFiles = projects.map((p) => ({
    ...p,
    files: p.files.map((f) => ({ ...f, downloadUrl: createSignedFileUrl(f.id) })),
  }));

  return NextResponse.json({
    profile,
    inquiries,
    projects: projectsWithSignedFiles,
    invoices,
    tickets,
  });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireSession([UserRole.CLIENT]);
  if (error || !session) return error!;

  const body = await req.json();
  const action = body?.action as string;

  if (action === "comment") {
    const { projectId, text } = z
      .object({ projectId: z.string(), text: z.string().min(1).max(2000) })
      .parse(body);
    if (!(await canAccessProject(session.user.id, UserRole.CLIENT, projectId))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const msg = await prisma.message.create({
      data: { authorId: session.user.id, projectId, body: text, visibleToClient: true },
    });
    return NextResponse.json({ message: msg }, { status: 201 });
  }

  if (action === "ticket") {
    const { projectId, subject, description, priority } = z
      .object({
        projectId: z.string(),
        subject: z.string().min(3),
        description: z.string().min(10),
        priority: z.nativeEnum(Priority).default(Priority.MEDIUM),
      })
      .parse(body);
    if (!(await canAccessProject(session.user.id, UserRole.CLIENT, projectId))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const ticket = await prisma.supportTicket.create({
      data: { projectId, createdById: session.user.id, subject, description, priority },
    });
    return NextResponse.json({ ticket }, { status: 201 });
  }

  if (action === "feedback") {
    const { projectId, rating, feedback, allowPublish } = z
      .object({
        projectId: z.string(),
        rating: z.number().int().min(1).max(5),
        feedback: z.string().min(5),
        allowPublish: z.boolean().default(false),
      })
      .parse(body);
    if (!(await canAccessProject(session.user.id, UserRole.CLIENT, projectId))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const profile = await prisma.clientProfile.findUnique({ where: { userId: session.user.id } });
    const testimonial = await prisma.testimonial.upsert({
      where: { projectId },
      update: { rating, feedback, allowPublish },
      create: {
        projectId,
        clientName: session.user.name || session.user.email,
        companyName: profile?.companyName,
        rating,
        feedback,
        allowPublish,
        approved: false,
      },
    });
    return NextResponse.json({ testimonial }, { status: 201 });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireSession([UserRole.CLIENT]);
  if (error || !session) return error!;

  const { name, companyName, phone, emailNotifications, requestDeletion } = await req.json();

  if (name) {
    await prisma.user.update({ where: { id: session.user.id }, data: { name: String(name) } });
  }

  const profile = await prisma.clientProfile.upsert({
    where: { userId: session.user.id },
    update: {
      ...(companyName !== undefined ? { companyName } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(emailNotifications !== undefined ? { emailNotifications: Boolean(emailNotifications) } : {}),
      ...(requestDeletion ? { deletionRequestedAt: new Date() } : {}),
    },
    create: { userId: session.user.id, companyName, phone },
  });

  if (requestDeletion) {
    await recordAuditLog({
      actorId: session.user.id,
      action: "CLIENT_DATA_DELETION_REQUESTED",
      resourceType: "ClientProfile",
      resourceId: profile.id,
    });
  }

  return NextResponse.json({ profile });
}

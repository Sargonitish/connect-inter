import { InvoiceStatus, UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireSession } from "@/lib/rbac";

const invoiceSchema = z.object({
  projectId: z.string(),
  amount: z.number().positive(),
  dueDate: z.string().optional(),
});

export async function GET() {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN]);
  if (error || !session) return error!;

  const invoices = await prisma.invoice.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      project: { select: { title: true } },
      clientProfile: { include: { user: { select: { name: true, email: true } } } },
    },
  });
  return NextResponse.json({ items: invoices });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN]);
  if (error || !session) return error!;

  const parsed = invoiceSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid invoice" }, { status: 422 });

  const project = await prisma.project.findUnique({ where: { id: parsed.data.projectId } });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      projectId: project.id,
      clientProfileId: project.clientProfileId,
      amount: parsed.data.amount,
      status: InvoiceStatus.SENT,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
    },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "INVOICE_CREATED",
    resourceType: "Invoice",
    resourceId: invoice.id,
  });

  return NextResponse.json({ invoice }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN]);
  if (error || !session) return error!;

  const { id, status } = (await req.json()) as { id: string; status: InvoiceStatus };
  const invoice = await prisma.invoice.update({
    where: { id },
    data: { status, paidAt: status === InvoiceStatus.PAID ? new Date() : null },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "INVOICE_STATUS_UPDATED",
    resourceType: "Invoice",
    resourceId: invoice.id,
    metadata: { status },
  });

  return NextResponse.json({ invoice });
}

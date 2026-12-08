import { LeadStatus, UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { notifyUsers, recordAuditLog, requireSession } from "@/lib/rbac";

const updateLeadSchema = z.object({
  id: z.string(),
  status: z.nativeEnum(LeadStatus).optional(),
  internalNotes: z.string().max(4000).optional(),
  quoteAmount: z.number().positive().optional(),
  quoteScope: z.string().min(5).optional(),
});

export async function GET() {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN, UserRole.MANAGER]);
  if (error || !session) return error!;

  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    include: { quotes: true, project: { select: { id: true, title: true } } },
  });
  return NextResponse.json({ items: leads });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN, UserRole.MANAGER]);
  if (error || !session) return error!;

  const parsed = updateLeadSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", details: parsed.error.flatten() }, { status: 422 });
  }

  const { id, status, internalNotes, quoteAmount, quoteScope } = parsed.data;
  const lead = await prisma.lead.update({
    where: { id },
    data: {
      ...(status ? { status } : {}),
      ...(internalNotes !== undefined ? { internalNotes } : {}),
    },
  });

  if (quoteAmount && quoteScope) {
    await prisma.quote.create({
      data: {
        leadId: lead.id,
        amount: quoteAmount,
        scope: quoteScope,
        status: LeadStatus.QUOTE_SENT,
      },
    });
    await prisma.lead.update({ where: { id: lead.id }, data: { status: LeadStatus.QUOTE_SENT } });
    if (lead.userId) {
      await notifyUsers({
        userIds: [lead.userId],
        type: "QUOTE_SENT",
        title: "Quote sent for your inquiry",
        message: `A new quote ($${quoteAmount}) is available in your Client Portal.`,
        link: "/portal/inquiries",
        sendMail: true,
      });
    }
  }

  await recordAuditLog({
    actorId: session.user.id,
    action: "LEAD_UPDATED",
    resourceType: "Lead",
    resourceId: lead.id,
  });

  return NextResponse.json({ lead });
}

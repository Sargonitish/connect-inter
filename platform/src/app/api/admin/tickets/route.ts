import { TicketStatus, UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notifyUsers, requireSession } from "@/lib/rbac";

export async function GET() {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN, UserRole.MANAGER]);
  if (error || !session) return error!;

  const tickets = await prisma.supportTicket.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      project: { select: { title: true } },
      createdBy: { select: { name: true, email: true } },
    },
  });
  return NextResponse.json({ items: tickets });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN, UserRole.MANAGER]);
  if (error || !session) return error!;

  const { id, status } = (await req.json()) as { id: string; status: TicketStatus };
  const ticket = await prisma.supportTicket.update({
    where: { id },
    data: { status },
  });

  await notifyUsers({
    userIds: [ticket.createdById],
    type: "TICKET_UPDATED",
    title: `Support ticket updated: ${ticket.subject}`,
    message: `Status changed to ${status}.`,
    link: "/portal/tickets",
    sendMail: true,
  });

  return NextResponse.json({ ticket });
}

import { AccountStatus, LeadStatus, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireSession } from "@/lib/rbac";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN, UserRole.MANAGER]);
  if (error || !session) return error!;

  const { id } = await params;
  const lead = await prisma.lead.findUnique({ where: { id }, include: { project: true } });
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  if (lead.project) return NextResponse.json({ error: "Lead already converted" }, { status: 409 });

  let user = await prisma.user.findUnique({ where: { email: lead.email.toLowerCase() } });
  if (!user) {
    const tempHash = await bcrypt.hash(crypto.randomUUID(), 10);
    user = await prisma.user.create({
      data: {
        email: lead.email.toLowerCase(),
        name: lead.name,
        passwordHash: tempHash,
        role: UserRole.CLIENT,
        status: AccountStatus.ACTIVE,
      },
    });
  }

  const clientProfile = await prisma.clientProfile.upsert({
    where: { userId: user.id },
    update: { companyName: lead.company ?? undefined, phone: lead.phone ?? undefined },
    create: { userId: user.id, companyName: lead.company, phone: lead.phone },
  });

  const project = await prisma.project.create({
    data: {
      leadId: lead.id,
      clientProfileId: clientProfile.id,
      projectManagerId: session.user.id,
      title: `${lead.company || lead.name} — ${lead.serviceSlug}`,
      serviceType: lead.serviceSlug,
      description: lead.description,
    },
  });

  await prisma.lead.update({
    where: { id: lead.id },
    data: { status: LeadStatus.ACCEPTED, userId: user.id },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "LEAD_CONVERTED",
    resourceType: "Project",
    resourceId: project.id,
    metadata: { leadId: lead.id },
  });

  return NextResponse.json({ project }, { status: 201 });
}

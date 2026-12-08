import { UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { sendEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { notifyUsers, recordAuditLog } from "@/lib/rbac";

const inquirySchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(30).optional(),
  company: z.string().max(120).optional(),
  serviceSlug: z.string().min(2),
  description: z.string().min(10).max(5000),
  budget: z.string().max(80).optional(),
  source: z.string().max(80).optional(),
  consentGiven: z.literal(true),
  websiteHoneypot: z.string().max(0).optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`inquiry:${ip}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many submissions. Please try again shortly." }, { status: 429 });
  }

  const body = await req.json();
  if (body?.websiteHoneypot) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 422 });
  }

  const session = await auth();
  const lead = await prisma.lead.create({
    data: {
      userId: session?.user?.id ?? null,
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      company: parsed.data.company,
      serviceSlug: parsed.data.serviceSlug,
      description: parsed.data.description,
      budget: parsed.data.budget,
      source: parsed.data.source,
      consentGiven: true,
    },
  });

  const admins = await prisma.user.findMany({
    where: { role: UserRole.SUPER_ADMIN, status: "ACTIVE" },
    select: { id: true },
  });

  await notifyUsers({
    userIds: admins.map((a) => a.id),
    type: "NEW_LEAD",
    title: `New inquiry from ${lead.name}`,
    message: `${lead.serviceSlug} inquiry received (${lead.email}).`,
    link: "/admin/leads",
    sendMail: true,
  });

  await sendEmail({
    to: lead.email,
    subject: "We received your inquiry — ApexForge Digital",
    html: `<p>Hi ${lead.name},</p><p>Thank you for reaching out about <strong>${lead.serviceSlug}</strong>. Our team will review your inquiry and follow up shortly.</p>`,
  }).catch(() => {});

  await recordAuditLog({
    actorId: session?.user?.id ?? null,
    action: "LEAD_SUBMITTED",
    resourceType: "Lead",
    resourceId: lead.id,
    ipAddress: ip,
  });

  return NextResponse.json({ id: lead.id, status: lead.status }, { status: 201 });
}

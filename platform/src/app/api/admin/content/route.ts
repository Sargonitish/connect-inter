import { UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireSession } from "@/lib/rbac";

export async function GET() {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN]);
  if (error || !session) return error!;

  const [settings, services, portfolio, testimonials, faqs, blogs, team] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    prisma.service.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.portfolioProject.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.fAQ.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.teamMemberPublicProfile.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return NextResponse.json({ settings, services, portfolio, testimonials, faqs, blogs, team });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN]);
  if (error || !session) return error!;

  const body = await req.json();
  const { type, data } = body as { type: string; data: Record<string, unknown> };

  let result: unknown = null;
  if (type === "settings") {
    result = await prisma.siteSettings.upsert({
      where: { id: "default" },
      update: data as never,
      create: Object.assign({ id: "default" }, data) as never,
    });
  } else if (type === "service") {
    result = data.id
      ? await prisma.service.update({ where: { id: String(data.id) }, data: data as never })
      : await prisma.service.create({ data: data as never });
  } else if (type === "portfolio") {
    result = data.id
      ? await prisma.portfolioProject.update({ where: { id: String(data.id) }, data: data as never })
      : await prisma.portfolioProject.create({ data: data as never });
  } else if (type === "testimonial_approve") {
    result = await prisma.testimonial.update({
      where: { id: String(data.id) },
      data: { approved: Boolean(data.approved) },
    });
  } else if (type === "faq") {
    result = data.id
      ? await prisma.fAQ.update({ where: { id: String(data.id) }, data: data as never })
      : await prisma.fAQ.create({ data: data as never });
  } else if (type === "blog") {
    result = data.id
      ? await prisma.blogPost.update({ where: { id: String(data.id) }, data: data as never })
      : await prisma.blogPost.create({ data: data as never });
  } else {
    return NextResponse.json({ error: "Unknown content type" }, { status: 400 });
  }

  await recordAuditLog({
    actorId: session.user.id,
    action: `CMS_${type.toUpperCase()}_UPDATED`,
    resourceType: type,
  });

  return NextResponse.json({ result });
}

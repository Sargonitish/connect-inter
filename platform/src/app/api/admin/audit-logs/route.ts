import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/rbac";

export async function GET() {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN]);
  if (error || !session) return error!;

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { actor: { select: { email: true, name: true, role: true } } },
  });

  return NextResponse.json({ items: logs });
}

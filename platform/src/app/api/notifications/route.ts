import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/rbac";

export async function GET() {
  const { session, error } = await requireSession();
  if (error || !session) return error!;

  const items = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return NextResponse.json({ items });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireSession();
  if (error || !session) return error!;

  const { id } = (await req.json()) as { id: string };
  await prisma.notification.updateMany({
    where: { id, userId: session.user.id },
    data: { read: true },
  });
  return NextResponse.json({ ok: true });
}

import { AccountStatus, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/rbac";

const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  companyName: z.string().max(150).optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`register:${ip}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many registration attempts." }, { status: 429 });
  }

  const parsed = registerSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid registration details." }, { status: 422 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await prisma.user.create({
    data: {
      email,
      name: parsed.data.name.trim(),
      passwordHash,
      role: UserRole.CLIENT,
      status: AccountStatus.ACTIVE,
      clientProfile: {
        create: {
          companyName: parsed.data.companyName?.trim() || null,
        },
      },
    },
    select: { id: true, email: true, role: true },
  });

  await recordAuditLog({
    actorId: user.id,
    action: "CLIENT_REGISTERED",
    resourceType: "User",
    resourceId: user.id,
    ipAddress: ip,
  });

  return NextResponse.json({ user }, { status: 201 });
}

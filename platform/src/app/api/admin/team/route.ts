import { AccountStatus, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireSession } from "@/lib/rbac";

const inviteStaffSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8).optional().or(z.literal("")),
  role: z.enum(["EMPLOYEE", "MANAGER"]),
  department: z.string().optional(),
  jobTitle: z.string().optional(),
  skills: z.array(z.string()).optional(),
});

export async function GET() {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN, UserRole.MANAGER]);
  if (error || !session) return error!;

  const staff = await prisma.user.findMany({
    where: { role: { in: ["EMPLOYEE", "MANAGER", "SUPER_ADMIN"] } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true,
      employeeProfile: true,
      _count: { select: { assignments: true, assignedTasks: true } },
    },
  });

  return NextResponse.json({ items: staff });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN]);
  if (error || !session) return error!;

  const parsed = inviteStaffSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid staff payload" }, { status: 422 });
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "Email already exists" }, { status: 409 });

  const rawPassword = parsed.data.password || crypto.randomUUID();
  const passwordHash = await bcrypt.hash(rawPassword, 12);
  const user = await prisma.user.create({
    data: {
      email,
      name: parsed.data.name,
      passwordHash,
      role: parsed.data.role,
      status: AccountStatus.ACTIVE,
      emailVerified: new Date(),
      employeeProfile: {
        create: {
          department: parsed.data.department,
          jobTitle: parsed.data.jobTitle,
          skills: parsed.data.skills || [],
        },
      },
    },
    select: { id: true, email: true, name: true, role: true, status: true },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "STAFF_CREATED",
    resourceType: "User",
    resourceId: user.id,
  });

  return NextResponse.json({ user }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireSession([UserRole.SUPER_ADMIN]);
  if (error || !session) return error!;

  const { userId, status, role } = (await req.json()) as {
    userId: string;
    status?: AccountStatus;
    role?: UserRole;
  };

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(status ? { status } : {}),
      ...(role ? { role } : {}),
    },
    select: { id: true, email: true, name: true, role: true, status: true },
  });

  await recordAuditLog({
    actorId: session.user.id,
    action: "STAFF_UPDATED",
    resourceType: "User",
    resourceId: user.id,
    metadata: { status, role },
  });

  return NextResponse.json({ user });
}

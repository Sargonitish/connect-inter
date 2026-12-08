import { UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canAccessProject, requireSession } from "@/lib/rbac";
import { readPrivateFile, verifySignedFileToken } from "@/lib/storage";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { session, error } = await requireSession();
  if (error || !session) return error!;

  const { id } = await params;
  const exp = req.nextUrl.searchParams.get("exp");
  const sig = req.nextUrl.searchParams.get("sig");

  if (!verifySignedFileToken(id, exp, sig)) {
    return NextResponse.json({ error: "Invalid or expired download link" }, { status: 403 });
  }

  const asset = await prisma.fileAsset.findUnique({ where: { id } });
  if (!asset || !asset.projectId) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
  if (!(await canAccessProject(session.user.id, session.user.role, asset.projectId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (session.user.role === UserRole.CLIENT && asset.visibility !== "CLIENT_VISIBLE") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const bytes = await readPrivateFile(asset.storageKey);
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Disposition": `attachment; filename="${asset.fileName}"`,
    },
  });
}

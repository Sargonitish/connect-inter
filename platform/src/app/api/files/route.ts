import { FileVisibility, UserRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canAccessProject, requireSession } from "@/lib/rbac";
import { createSignedFileUrl, savePrivateFile } from "@/lib/storage";

export async function POST(req: NextRequest) {
  const { session, error } = await requireSession();
  if (error || !session) return error!;

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const projectId = String(formData.get("projectId") || "");
  const category = String(formData.get("category") || "DELIVERABLE");
  const requestedVis = String(formData.get("visibility") || "CLIENT_VISIBLE");

  if (!file || !projectId) {
    return NextResponse.json({ error: "file and projectId are required" }, { status: 400 });
  }
  if (!(await canAccessProject(session.user.id, session.user.role, projectId))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const storageKey = await savePrivateFile(file.name, buffer);

  const visibility =
    session.user.role === UserRole.CLIENT
      ? FileVisibility.CLIENT_VISIBLE
      : requestedVis === "INTERNAL"
        ? FileVisibility.INTERNAL
        : FileVisibility.CLIENT_VISIBLE;

  const asset = await prisma.fileAsset.create({
    data: {
      projectId,
      uploadedById: session.user.id,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: buffer.length,
      storageKey,
      category,
      visibility,
    },
  });

  return NextResponse.json({ file: { ...asset, downloadUrl: createSignedFileUrl(asset.id) } }, { status: 201 });
}

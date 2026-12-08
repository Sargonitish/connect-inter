import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

const STORAGE_ROOT = path.resolve(process.cwd(), process.env.STORAGE_DIR || "./storage");

function getSecret(): string {
  return process.env.FILE_SIGNING_SECRET || process.env.AUTH_SECRET || "dev-file-secret";
}

export async function savePrivateFile(fileName: string, buffer: Buffer): Promise<string> {
  await fs.mkdir(STORAGE_ROOT, { recursive: true });
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageKey = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}-${safeName}`;
  await fs.writeFile(path.join(STORAGE_ROOT, storageKey), buffer);
  return storageKey;
}

export async function readPrivateFile(storageKey: string): Promise<Buffer> {
  const resolved = path.resolve(STORAGE_ROOT, path.basename(storageKey));
  return fs.readFile(resolved);
}

export function createSignedFileUrl(fileId: string, ttlSeconds = 300): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(`${fileId}:${exp}`)
    .digest("hex");
  return `/api/files/${fileId}/download?exp=${exp}&sig=${sig}`;
}

export function verifySignedFileToken(fileId: string, exp: string | null, sig: string | null): boolean {
  if (!exp || !sig) return false;
  const expNum = Number(exp);
  if (!Number.isFinite(expNum) || expNum < Math.floor(Date.now() / 1000)) return false;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(`${fileId}:${expNum}`)
    .digest("hex");
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}

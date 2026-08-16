import "server-only";

import { createHash, randomUUID } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

function storageRoot() {
  return path.resolve(process.env.DOCUMENT_STORAGE_PATH ?? "./.local/documents");
}

export async function storeDocument(userId: string, fileName: string, bytes: Uint8Array) {
  const directory = path.join(storageRoot(), userId);
  await mkdir(directory, { recursive: true });
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const fileKey = path.join(userId, `${randomUUID()}-${safeName}`);
  await writeFile(path.join(storageRoot(), fileKey), bytes);
  return { fileKey, checksum: createHash("sha256").update(bytes).digest("hex"), size: bytes.byteLength };
}

export function documentPath(fileKey: string) {
  const resolved = path.resolve(storageRoot(), fileKey);
  if (!resolved.startsWith(storageRoot())) throw new Error("Invalid document key.");
  return resolved;
}

export async function readDocument(fileKey: string) {
  const resolved = path.resolve(storageRoot(), fileKey);
  if (!resolved.startsWith(storageRoot())) throw new Error("Invalid document key.");
  return readFile(resolved);
}

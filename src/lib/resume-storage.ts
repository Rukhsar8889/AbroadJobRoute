import "server-only";

import { randomUUID } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const PDF_MAGIC_BYTES = "%PDF-";

export type SavedResume = { resumeUrl: string; resumeFileName: string };

function storageRoot() {
  const configured = process.env.DOCUMENT_STORAGE_PATH ?? path.join(".local", "storage");
  return path.isAbsolute(configured) ? configured : path.join(process.cwd(), configured);
}

function resumeDirectory(userId: string) {
  return path.join(storageRoot(), "resumes", userId);
}

export function isPdfUpload(file: File) {
  const hasPdfExtension = file.name.toLowerCase().endsWith(".pdf");
  const hasPdfType = file.type === "" || file.type === "application/pdf";
  return hasPdfExtension && hasPdfType;
}

export async function saveResume(userId: string, file: File): Promise<SavedResume> {
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!buffer.subarray(0, PDF_MAGIC_BYTES.length).toString("latin1").startsWith(PDF_MAGIC_BYTES)) {
    throw new ResumeValidationError("The uploaded file is not a valid PDF document.");
  }

  const directory = resumeDirectory(userId);
  await mkdir(directory, { recursive: true });
  const fileId = `${randomUUID()}.pdf`;
  await writeFile(path.join(directory, fileId), buffer);

  return { resumeUrl: `/api/candidate/resume/${fileId}`, resumeFileName: path.basename(file.name) };
}

export async function readResume(userId: string, fileId: string) {
  if (!/^[0-9a-f-]{36}\.pdf$/i.test(fileId)) return null;
  try {
    return await readFile(path.join(resumeDirectory(userId), fileId));
  } catch {
    return null;
  }
}

export class ResumeValidationError extends Error {}

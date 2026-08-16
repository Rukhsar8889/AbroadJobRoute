import path from "path";

import { problem, requireUser } from "@/lib/api";
import { readDocument } from "@/lib/cv/storage";

const CONTENT_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export async function GET(_request: Request, context: { params: Promise<{ key: string[] }> }) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const { key } = await context.params;
  const fileKey = key.map(decodeURIComponent).join("/");
  if (!fileKey.startsWith(`${auth.user.id}/`)) return problem("Document not found.", 404);

  try {
    const bytes = await readDocument(fileKey);
    const fileName = path.basename(fileKey);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "content-type": CONTENT_TYPES[path.extname(fileName).toLowerCase()] ?? "application/octet-stream",
        "content-disposition": `attachment; filename="${fileName}"`,
        "cache-control": "private, no-store",
      },
    });
  } catch {
    return problem("Document not found.", 404);
  }
}

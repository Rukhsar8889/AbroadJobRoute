import { CvTemplateSource, DocumentFormat } from "@/generated/prisma/enums";
import { problem, requireUser } from "@/lib/api";
import { storeDocument } from "@/lib/cv/storage";
import { db } from "@/lib/db";

const MAX_TEMPLATE_BYTES = 5 * 1024 * 1024;

export async function GET() {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const templates = await db.cvTemplateAsset.findMany({
    where: { userId: auth.user.id, deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, countryCode: true, format: true, source: true, fileSize: true, notes: true, createdAt: true },
  });
  return Response.json({ templates });
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return problem("Upload the template as multipart/form-data.", 400);
  }

  const file = form.get("file");
  if (!(file instanceof File)) return problem("Attach a DOCX or PDF template file.", 400);
  if (file.size === 0 || file.size > MAX_TEMPLATE_BYTES) return problem("Templates must be between 1 byte and 5 MB.", 400);

  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const isDocx = file.name.toLowerCase().endsWith(".docx");
  if (!isPdf && !isDocx) return problem("Only PDF or DOCX templates are supported.", 400);

  const name = String(form.get("name") ?? file.name).slice(0, 120);
  const countryCode = form.get("countryCode") ? String(form.get("countryCode")).slice(0, 3).toUpperCase() : null;
  const notes = form.get("notes") ? String(form.get("notes")).slice(0, 500) : null;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const stored = await storeDocument(auth.user.id, file.name, bytes);

  const template = await db.cvTemplateAsset.create({
    data: {
      userId: auth.user.id,
      name,
      countryCode,
      notes,
      format: isPdf ? DocumentFormat.PDF : DocumentFormat.DOCX,
      source: CvTemplateSource.USER_UPLOAD,
      fileKey: stored.fileKey,
      fileSize: stored.size,
      checksum: stored.checksum,
    },
    select: { id: true, name: true, countryCode: true, format: true, fileSize: true, createdAt: true },
  });

  return Response.json({ template }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return problem("Provide the template id.", 400);
  const result = await db.cvTemplateAsset.updateMany({ where: { id, userId: auth.user.id, deletedAt: null }, data: { deletedAt: new Date() } });
  if (result.count === 0) return problem("Template not found.", 404);
  return Response.json({ message: "Template removed." });
}

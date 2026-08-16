import { getCurrentUser } from "@/lib/auth";
import { MAX_CV_BYTES, detectCvFormat, extractCvText, extractProfileFacts } from "@/lib/cv-extract";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to upload a CV." }, { status: 401 });

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Upload the CV as multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Attach a CV file to upload." }, { status: 400 });
  if (file.size === 0) return Response.json({ error: "That file is empty." }, { status: 400 });
  if (file.size > MAX_CV_BYTES) {
    return Response.json({ error: "The CV must be 5MB or smaller." }, { status: 413 });
  }

  const format = detectCvFormat(file.name, file.type);
  if (!format) return Response.json({ error: "Only PDF and DOCX files can be parsed." }, { status: 415 });

  let text: string;
  try {
    text = await extractCvText(Buffer.from(await file.arrayBuffer()), format);
  } catch {
    logger.warn("workspace.parse_cv.extraction_failed", { format });
    return Response.json(
      { error: "That file could not be read. It may be scanned or password protected — enter your details manually." },
      { status: 422 },
    );
  }

  if (text.trim().length < 100) {
    return Response.json(
      { error: "No selectable text was found in that file. Enter your details manually instead." },
      { status: 422 },
    );
  }

  const facts = extractProfileFacts(text, file.name);
  logger.info("workspace.parse_cv.completed", {
    userId: user.id,
    format,
    extracted: facts.extractedFields.join(",") || "none",
  });

  return Response.json(facts);
}

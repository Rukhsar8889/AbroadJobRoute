import { z } from "zod";

import { problem, readJson, requireUser } from "@/lib/api";
import { generateCountryCv } from "@/lib/cv/service";

const schema = z.object({
  formatId: z.string().trim().min(1).optional(),
  countryCode: z.string().trim().max(3).optional(),
  fileFormat: z.enum(["PDF", "DOCX"]).default("PDF"),
  targetRole: z.string().trim().max(160).optional(),
  jobId: z.string().trim().optional(),
  templateAssetId: z.string().trim().optional(),
});

export async function POST(request: Request) {
  const auth = await requireUser();
  if ("response" in auth) return auth.response;
  const json = await readJson(request);
  if ("response" in json) return json.response;
  const parsed = schema.safeParse(json.body);
  if (!parsed.success) return problem("Please check the CV generation options.", 400);

  const generated = await generateCountryCv({ userId: auth.user.id, ...parsed.data });
  if ("error" in generated) return problem(generated.error, 400);

  return Response.json({
    cvVersionId: generated.cvVersionId,
    fileName: generated.fileName,
    atsScore: generated.atsScore,
    downloadUrl: `/api/cv/download/${encodeURIComponent(generated.fileKey)}`,
    compliance: generated.document.compliance,
    sections: generated.document.sections.map((section) => section.heading),
  });
}

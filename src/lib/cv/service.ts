import "server-only";

import { CVKind, DocumentFormat } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import { getCvFormat, getCvFormatForCountry, DEFAULT_CV_FORMAT_ID } from "@/lib/cv/country-formats";
import type { CvDocument } from "@/lib/cv/document-model";
import { buildCvDocument } from "@/lib/cv/generator";
import { renderCvToDocx } from "@/lib/cv/render/docx";
import { renderCvToPdf } from "@/lib/cv/render/pdf";
import { storeDocument } from "@/lib/cv/storage";
import { loadCandidateDossier } from "@/lib/match/candidate";
import { logger } from "@/lib/logger";

export type GeneratedCv = {
  document: CvDocument;
  fileName: string;
  fileKey: string;
  contentType: string;
  bytes: Uint8Array;
  cvVersionId: string;
  atsScore: number;
};

const CONTENT_TYPES: Record<"PDF" | "DOCX", string> = {
  PDF: "application/pdf",
  DOCX: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

function atsScoreFor(document: CvDocument) {
  const sectionScore = Math.min(50, document.sections.length * 8);
  const warningPenalty = document.compliance.warnings.length * 6;
  const contactScore = document.header.contactLines.length >= 2 ? 20 : 8;
  const experienceScore = document.sections.some((section) => section.blocks.some((block) => block.kind === "timeline" && block.entries.length > 0)) ? 25 : 0;
  const photoPenalty = document.layout.style === "ats" && document.header.photoUrl ? 15 : 0;
  return Math.max(0, Math.min(100, sectionScore + contactScore + experienceScore - warningPenalty - photoPenalty));
}

export function resolveFormatId(input: { formatId?: string; countryCode?: string | null }) {
  if (input.formatId && getCvFormat(input.formatId)) return input.formatId;
  return getCvFormatForCountry(input.countryCode)?.id ?? DEFAULT_CV_FORMAT_ID;
}

export async function generateCountryCv(input: {
  userId: string;
  formatId?: string;
  countryCode?: string | null;
  fileFormat: "PDF" | "DOCX";
  jobId?: string;
  targetRole?: string;
  templateAssetId?: string;
}): Promise<GeneratedCv | { error: string }> {
  const dossier = await loadCandidateDossier(input.userId);
  if (!dossier) return { error: "Candidate profile not found." };
  const formatId = resolveFormatId({ formatId: input.formatId, countryCode: input.countryCode });
  const format = getCvFormat(formatId);
  if (!format) return { error: "Unknown CV format." };

  let templateNote: string | undefined;
  if (input.templateAssetId) {
    const template = await db.cvTemplateAsset.findFirst({ where: { id: input.templateAssetId, userId: input.userId, deletedAt: null } });
    if (!template) return { error: "Template not found." };
    templateNote = `Generated against uploaded template "${template.name}" (${template.format}).`;
  }

  const document = buildCvDocument(dossier, formatId, { targetRole: input.targetRole });
  if (templateNote) document.compliance.rules = [...document.compliance.rules, templateNote];

  const bytes = input.fileFormat === "PDF" ? await renderCvToPdf(document) : new Uint8Array(await renderCvToDocx(document));
  const fileName = `${dossier.name.replace(/\s+/g, "_")}_${format.documentName}_${format.countryCodes[0]}.${input.fileFormat.toLowerCase()}`;
  const stored = await storeDocument(input.userId, fileName, bytes);

  const existingCv = await db.cV.findFirst({ where: { userId: input.userId, kind: CVKind.TAILORED, name: format.label, deletedAt: null } });
  const cv =
    existingCv ??
    (await db.cV.create({
      data: { userId: input.userId, name: format.label, kind: CVKind.TAILORED, sourceFormat: input.fileFormat === "PDF" ? DocumentFormat.PDF : DocumentFormat.DOCX },
    }));

  const lastVersion = await db.cVVersion.findFirst({ where: { cvId: cv.id }, orderBy: { versionNumber: "desc" }, select: { versionNumber: true } });
  const atsScore = atsScoreFor(document);
  const version = await db.cVVersion.create({
    data: {
      cvId: cv.id,
      versionNumber: (lastVersion?.versionNumber ?? 0) + 1,
      content: { document, fileKey: stored.fileKey, fileName, checksum: stored.checksum } as object,
      countryCode: format.countryCodes[0],
      jobId: input.jobId,
      atsScore,
    },
  });

  logger.info("cv.generated", { userId: input.userId, formatId, fileFormat: input.fileFormat, atsScore });

  return { document, fileName, fileKey: stored.fileKey, contentType: CONTENT_TYPES[input.fileFormat], bytes, cvVersionId: version.id, atsScore };
}

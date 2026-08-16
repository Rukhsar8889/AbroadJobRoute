import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

import type { CvDocument } from "@/lib/cv/document-model";

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 48;
const LABEL_COLUMN = 130;

function hexToRgb(hex: string) {
  const value = hex.replace("#", "");
  return rgb(Number.parseInt(value.slice(0, 2), 16) / 255, Number.parseInt(value.slice(2, 4), 16) / 255, Number.parseInt(value.slice(4, 6), 16) / 255);
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

type Writer = {
  page: PDFPage;
  y: number;
  pages: number;
};

export async function renderCvToPdf(document: CvDocument): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const accent = hexToRgb(document.layout.accentColor);
  const contentWidth = PAGE_WIDTH - MARGIN * 2;

  const writer: Writer = { page: pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]), y: PAGE_HEIGHT - MARGIN, pages: 1 };

  const ensureSpace = (needed: number) => {
    if (writer.y - needed < MARGIN) {
      writer.page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      writer.y = PAGE_HEIGHT - MARGIN;
      writer.pages += 1;
    }
  };

  const drawText = (text: string, options: { font?: PDFFont; size?: number; color?: ReturnType<typeof rgb>; x?: number; maxWidth?: number; lineGap?: number }) => {
    const font = options.font ?? regular;
    const size = options.size ?? 10;
    const x = options.x ?? MARGIN;
    const maxWidth = options.maxWidth ?? contentWidth - (x - MARGIN);
    for (const line of wrap(text, font, size, maxWidth)) {
      ensureSpace(size + 4);
      writer.page.drawText(line, { x, y: writer.y - size, size, font, color: options.color ?? rgb(0.1, 0.12, 0.15) });
      writer.y -= size + (options.lineGap ?? 3);
    }
  };

  drawText(document.header.name, { font: bold, size: 20, color: accent, lineGap: 4 });
  if (document.header.title) drawText(document.header.title, { size: 12, color: rgb(0.25, 0.28, 0.32) });
  for (const line of document.header.contactLines) drawText(line, { size: 9, color: rgb(0.35, 0.38, 0.42) });
  if (document.header.photoUrl) drawText(`Photo on file: ${document.header.photoUrl}`, { size: 8, color: rgb(0.45, 0.47, 0.5) });

  writer.y -= 6;
  ensureSpace(12);
  writer.page.drawLine({ start: { x: MARGIN, y: writer.y }, end: { x: PAGE_WIDTH - MARGIN, y: writer.y }, thickness: 1, color: accent });
  writer.y -= 14;

  for (const section of document.sections) {
    ensureSpace(30);
    drawText(section.heading.toUpperCase(), { font: bold, size: 11, color: accent, lineGap: 5 });

    for (const block of section.blocks) {
      if (block.kind === "text") {
        drawText(block.text, { size: 10 });
      } else if (block.kind === "bullets") {
        for (const item of block.items) drawText(`• ${item}`, { size: 10, x: MARGIN + 8, maxWidth: contentWidth - 8 });
      } else if (block.kind === "keyValues" || block.kind === "matrix") {
        for (const row of block.rows) {
          ensureSpace(14);
          const startY = writer.y;
          writer.page.drawText(row.label, { x: MARGIN, y: startY - 10, size: 10, font: bold, color: rgb(0.15, 0.17, 0.2) });
          const valueLines = wrap(row.value, regular, 10, contentWidth - LABEL_COLUMN);
          valueLines.forEach((line, index) => {
            writer.page.drawText(line, { x: MARGIN + LABEL_COLUMN, y: startY - 10 - index * 13, size: 10, font: regular, color: rgb(0.2, 0.22, 0.25) });
          });
          writer.y = startY - 10 - (valueLines.length - 1) * 13 - 6;
        }
      } else if (block.kind === "timeline") {
        for (const entry of block.entries) {
          ensureSpace(24);
          const startY = writer.y;
          if (document.layout.style === "tabular") {
            writer.page.drawText(entry.period, { x: MARGIN, y: startY - 11, size: 10, font: regular, color: rgb(0.35, 0.38, 0.42) });
            writer.page.drawText(entry.title, { x: MARGIN + LABEL_COLUMN, y: startY - 11, size: 11, font: bold, color: rgb(0.1, 0.12, 0.15) });
            writer.y = startY - 25;
            if (entry.subtitle) drawText(entry.subtitle, { size: 10, x: MARGIN + LABEL_COLUMN, color: rgb(0.3, 0.32, 0.36) });
            if (entry.description) drawText(entry.description, { size: 9.5, x: MARGIN + LABEL_COLUMN });
            for (const bullet of entry.bullets) drawText(`• ${bullet}`, { size: 9.5, x: MARGIN + LABEL_COLUMN });
          } else {
            writer.page.drawText(entry.title, { x: MARGIN, y: startY - 12, size: 11, font: bold, color: rgb(0.1, 0.12, 0.15) });
            const periodWidth = regular.widthOfTextAtSize(entry.period, 9.5);
            writer.page.drawText(entry.period, { x: PAGE_WIDTH - MARGIN - periodWidth, y: startY - 12, size: 9.5, font: regular, color: rgb(0.35, 0.38, 0.42) });
            writer.y = startY - 26;
            if (entry.subtitle) drawText([entry.subtitle, entry.location].filter(Boolean).join(" — "), { size: 10, color: rgb(0.3, 0.32, 0.36) });
            if (entry.description) drawText(entry.description, { size: 9.5 });
            for (const bullet of entry.bullets) drawText(`• ${bullet}`, { size: 9.5, x: MARGIN + 8, maxWidth: contentWidth - 8 });
          }
          writer.y -= 6;
        }
      }
    }
    writer.y -= 8;
  }

  return pdf.save();
}

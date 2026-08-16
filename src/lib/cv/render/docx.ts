import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from "docx";

import type { CvDocument } from "@/lib/cv/document-model";

function twoColumnTable(rows: Array<{ label: string; value: string }>) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows.map(
      (row) =>
        new TableRow({
          children: [
            new TableCell({ width: { size: 30, type: WidthType.PERCENTAGE }, children: [new Paragraph({ children: [new TextRun({ text: row.label, bold: true })] })] }),
            new TableCell({ width: { size: 70, type: WidthType.PERCENTAGE }, children: [new Paragraph(row.value)] }),
          ],
        }),
    ),
  });
}

export async function renderCvToDocx(document: CvDocument): Promise<Buffer> {
  const children: Array<Paragraph | Table> = [];
  const accent = document.layout.accentColor.replace("#", "");

  children.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun({ text: document.header.name, bold: true, color: accent, size: 40 })] }));
  if (document.header.title) children.push(new Paragraph({ children: [new TextRun({ text: document.header.title, size: 24, color: "444444" })] }));
  for (const line of document.header.contactLines) children.push(new Paragraph({ children: [new TextRun({ text: line, size: 18, color: "666666" })] }));
  children.push(new Paragraph({ text: "" }));

  for (const section of document.sections) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: section.heading, bold: true, color: accent })] }));
    for (const block of section.blocks) {
      if (block.kind === "text") {
        children.push(new Paragraph(block.text));
      } else if (block.kind === "bullets") {
        for (const item of block.items) children.push(new Paragraph({ text: item, bullet: { level: 0 } }));
      } else if (block.kind === "keyValues" || block.kind === "matrix") {
        children.push(twoColumnTable(block.rows));
        children.push(new Paragraph({ text: "" }));
      } else if (block.kind === "timeline") {
        for (const entry of block.entries) {
          if (document.layout.style === "tabular") {
            children.push(
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({ width: { size: 25, type: WidthType.PERCENTAGE }, children: [new Paragraph(entry.period)] }),
                      new TableCell({
                        width: { size: 75, type: WidthType.PERCENTAGE },
                        children: [
                          new Paragraph({ children: [new TextRun({ text: entry.title, bold: true })] }),
                          ...(entry.subtitle ? [new Paragraph(entry.subtitle)] : []),
                          ...(entry.description ? [new Paragraph(entry.description)] : []),
                          ...entry.bullets.map((bullet) => new Paragraph({ text: bullet, bullet: { level: 0 } })),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            );
            children.push(new Paragraph({ text: "" }));
          } else {
            children.push(
              new Paragraph({
                children: [new TextRun({ text: entry.title, bold: true }), new TextRun({ text: `\t${entry.period}`, color: "666666" })],
                alignment: AlignmentType.LEFT,
              }),
            );
            if (entry.subtitle) children.push(new Paragraph({ children: [new TextRun({ text: [entry.subtitle, entry.location].filter(Boolean).join(" — "), italics: true })] }));
            if (entry.description) children.push(new Paragraph(entry.description));
            for (const bullet of entry.bullets) children.push(new Paragraph({ text: bullet, bullet: { level: 0 } }));
            children.push(new Paragraph({ text: "" }));
          }
        }
      }
    }
  }

  const docxDocument = new Document({ sections: [{ properties: {}, children }] });
  return Packer.toBuffer(docxDocument);
}

import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const supportedTypes = new Map([["application/pdf", "PDF"], ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "DOCX"], ["text/plain", "TXT"]]);
const commonSkills = ["JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Python", "SQL", "PostgreSQL", "AWS", "Docker", "Git", "HTML", "CSS"];

function extractProfile(text: string) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? null;
  const phone = text.match(/(?:\+?\d[\d\s().-]{7,}\d)/)?.[0] ?? null;
  const skills = commonSkills.filter((skill) => new RegExp(`\\b${skill.replace(".", "\\.")}\\b`, "i").test(text));
  return { name: lines.find((line) => line.length <= 80 && !line.includes("@")) ?? null, professionalTitle: lines.find((line) => /developer|engineer|designer|manager|analyst|consultant/i.test(line)) ?? null, email, phone, skills };
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to upload a resume." }, { status: 401 });
  const formData = await request.formData();
  const file = formData.get("resume");
  if (!(file instanceof File)) return Response.json({ error: "Choose a resume file." }, { status: 400 });
  if (file.size === 0 || file.size > MAX_FILE_BYTES) return Response.json({ error: "Resume must be between 1 byte and 10 MB." }, { status: 400 });
  const format = supportedTypes.get(file.type);
  if (!format) return Response.json({ error: "Only PDF, DOCX, and TXT resumes are supported." }, { status: 400 });
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    let text: string;
    if (format === "TXT") text = buffer.toString("utf8");
    else if (format === "DOCX") text = (await mammoth.extractRawText({ buffer })).value;
    else { const parser = new PDFParse({ data: buffer }); text = (await parser.getText()).text; await parser.destroy(); }
    if (!text.trim()) return Response.json({ error: "No readable text was found. Upload a text-based PDF/DOCX or a TXT file." }, { status: 422 });
    const extracted = extractProfile(text);
    const cv = await db.$transaction(async (transaction) => {
      await transaction.cV.updateMany({ where: { userId: user.id, kind: "MASTER", deletedAt: null }, data: { deletedAt: new Date() } });
      const created = await transaction.cV.create({ data: { userId: user.id, name: file.name, kind: "MASTER", immutable: true, sourceFormat: format, rawText: text, versions: { create: { versionNumber: 1, content: extracted } } }, include: { versions: true } });
      await transaction.user.update({ where: { id: user.id }, data: { name: extracted.name ?? user.name } });
      await transaction.candidateProfile.update({ where: { userId: user.id }, data: { professionalTitle: extracted.professionalTitle, phone: extracted.phone, skills: { deleteMany: {}, create: extracted.skills.map((name) => ({ name, evidence: "Found in uploaded master CV" })) } } });
      return created;
    });
    return Response.json({ cvId: cv.id, extracted, message: "Master CV saved. Review extracted details before using them in applications." }, { status: 201 });
  } catch { return Response.json({ error: "The resume could not be processed. Please try a readable PDF, DOCX, or TXT file." }, { status: 422 }); }
}

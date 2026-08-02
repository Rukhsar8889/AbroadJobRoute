import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";
import mammoth from "mammoth";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const supportedTypes = new Map([["application/pdf", "PDF"], ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "DOCX"], ["text/plain", "TXT"]]);
const commonSkills = ["JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Python", "SQL", "PostgreSQL", "AWS", "Docker", "Git", "HTML", "CSS"];

function toDate(value: string | null) { if (!value) return null; const match = value.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4})/i); if (!match) return null; const month = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].indexOf(match[1].slice(0, 3).toLowerCase()); return month < 0 ? null : new Date(Date.UTC(Number(match[2]), month, 1)); }

function extractProfile(text: string) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] ?? null;
  const phone = text.match(/(?:\+?\d[\d\s().-]{7,}\d)/)?.[0] ?? null;
  const skills = commonSkills.filter((skill) => new RegExp(`\\b${skill.replace(".", "\\.")}\\b`, "i").test(text));
  const section = (pattern: RegExp) => { const index = lines.findIndex((line) => pattern.test(line)); return index >= 0 ? lines.slice(index + 1, Math.min(index + 4, lines.length)).join(" ") : null; };
  const links = Array.from(text.matchAll(/https?:\/\/[^\s)]+/gi), (match) => match[0]);
  const experiences = Array.from(text.matchAll(/Organization:\s*([^\n]+)[\s\S]*?Tenure:\s*([^\n]+)\s*\nDesignation:\s*([^\n]+)([\s\S]*?)(?=\nOrganization:|\nACADEMIC EDUCATION:)/gi), (match) => { const body = match[4].trim(); const achievement = body.match(/Achievement[s]?:([\s\S]*?)(?=\nOrganization:|\nACADEMIC EDUCATION:|$)/i)?.[1]?.trim() ?? ""; return { company: match[1].trim(), role: match[3].trim(), tenure: match[2].trim(), startDate: match[2].match(/^[^-–]+/)?.[0]?.trim() ?? null, endDate: match[2].match(/[-–]\s*(.+)$/)?.[1]?.trim() ?? null, description: body.replace(/Achievement[s]?:[\s\S]*$/i, "").trim(), achievements: achievement.split(/\n(?=•|-)/).map((item) => item.replace(/^[•-]\s*/, "").trim()).filter(Boolean), technologies: commonSkills.filter((skill) => new RegExp(`\\b${skill.replace(".", "\\.")}\\b`, "i").test(body)) }; });
  const education = Array.from(text.matchAll(/^(.*?)\s{1,}(?:AIOU|UOS|GCUF|[A-Z]{2,})\s+(20\d{2})\s*$/gim), (match) => ({ institution: match[0].replace(match[1], "").replace(match[2], "").trim(), degree: match[1].trim(), endDate: match[2] }));
  return { name: lines.find((line) => line.length <= 80 && !line.includes("@")) ?? null, professionalTitle: lines.find((line) => /developer|engineer|designer|manager|analyst|consultant/i.test(line)) ?? null, email, phone, skills, summary: section(/summary|profile|objective/i), experience: section(/experience|employment|work history/i), experiences, education: section(/education|academic/i), educationRecords: education, certifications: section(/certifications?|licenses?/i), projects: section(/projects?/i), links, languages: section(/languages?/i) };
}

function atsAnalysis(text: string, extracted: ReturnType<typeof extractProfile>) {
  const sections = [extracted.summary, extracted.experience, extracted.education, extracted.certifications, extracted.projects].filter(Boolean).length;
  const contact = [extracted.name, extracted.email, extracted.phone].filter(Boolean).length;
  const structure = Math.min(25, sections * 5 + contact * 3);
  const skills = Math.min(25, extracted.skills.length * 3);
  const length = text.trim().length >= 800 ? 20 : text.trim().length >= 400 ? 14 : text.trim().length >= 150 ? 8 : 3;
  const links = Math.min(10, extracted.links.length * 5);
  const readability = linesScore(text);
  return { score: Math.min(100, structure + skills + length + links + readability), structure, skills, length, links, readability };
}

function linesScore(text: string) { const lines = text.split(/\r?\n/).filter((line) => line.trim()).length; return lines >= 12 ? 20 : lines >= 6 ? 14 : 8; }

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to upload a resume." }, { status: 401 });
  const formData = await request.formData();
  const file = formData.get("resume");
  if (!(file instanceof File)) return Response.json({ error: "Choose a resume file." }, { status: 400 });
  if (file.size === 0 || file.size > MAX_FILE_BYTES) return Response.json({ error: "Resume must be between 1 byte and 10 MB." }, { status: 400 });
  const format = supportedTypes.get(file.type) as "PDF" | "DOCX" | "TXT" | undefined;
  if (!format) return Response.json({ error: "Only PDF, DOCX, and TXT resumes are supported." }, { status: 400 });
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    let text: string;
    if (format === "TXT") text = buffer.toString("utf8");
    else if (format === "DOCX") text = (await mammoth.extractRawText({ buffer })).value;
    else { const { PDFParse } = await import("pdf-parse"); const parser = new PDFParse({ data: buffer }); text = (await parser.getText()).text; await parser.destroy(); }
    if (!text.trim()) return Response.json({ error: "No readable text was found. Upload a text-based PDF/DOCX or a TXT file." }, { status: 422 });
    const extracted = extractProfile(text);
    const ats = atsAnalysis(text, extracted);
    const cv = await db.$transaction(async (transaction) => {
      await transaction.cV.updateMany({ where: { userId: user.id, kind: "MASTER", deletedAt: null }, data: { deletedAt: new Date() } });
      const created = await transaction.cV.create({ data: { userId: user.id, name: file.name, kind: "MASTER", immutable: true, sourceFormat: format, rawText: text, versions: { create: { versionNumber: 1, atsScore: ats.score, content: extracted } } }, include: { versions: true } });
      await transaction.user.update({ where: { id: user.id }, data: { name: extracted.name ?? user.name } });
      const profile = await transaction.candidateProfile.update({ where: { userId: user.id }, data: { professionalTitle: extracted.professionalTitle, summary: extracted.summary, phone: extracted.phone, totalExperienceMonths: extracted.experiences.length ? extracted.experiences.length * 12 : null, skills: { deleteMany: {}, create: extracted.skills.map((name) => ({ name, evidence: "Found in uploaded master CV" })) } } });
      await transaction.candidateExperience.deleteMany({ where: { profileId: profile.id } });
      await transaction.candidateEducation.deleteMany({ where: { profileId: profile.id } });
      await transaction.candidateLink.deleteMany({ where: { profileId: profile.id } });
      await transaction.candidateExperience.createMany({ data: extracted.experiences.map((item, index) => ({ profileId: profile.id, company: item.company, role: item.role, startDate: toDate(item.startDate), endDate: toDate(item.endDate), current: /present|current/i.test(item.endDate ?? ""), description: item.description, achievements: item.achievements, technologies: item.technologies, sortOrder: index })) });
      await transaction.candidateEducation.createMany({ data: extracted.educationRecords.map((item) => ({ profileId: profile.id, institution: item.institution, degree: item.degree, endDate: toDate(item.endDate) })) });
      await transaction.candidateLink.createMany({ data: extracted.links.map((url) => ({ profileId: profile.id, label: /linkedin/i.test(url) ? "LinkedIn" : /portfolio/i.test(url) ? "Portfolio" : "Website", url })), skipDuplicates: true });
      return created;
    });
    return Response.json({ cvId: cv.id, extracted, ats, message: "Master CV saved. Review extracted details before using them in applications." }, { status: 201 });
  } catch (error) { logger.error("resume.upload.failed", { format, reason: error instanceof Error ? error.message.slice(0, 180) : "unknown" }); return Response.json({ error: "The resume could not be processed. Please try a readable PDF, DOCX, or TXT file." }, { status: 422 }); }
}

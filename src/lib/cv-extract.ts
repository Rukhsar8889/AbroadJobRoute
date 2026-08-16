import "server-only";

import mammoth from "mammoth";
import type { ParsedCvFacts } from "@/lib/workspace-types";

export const MAX_CV_BYTES = 5 * 1024 * 1024;

const SKILL_SECTION_HEADINGS = [
  "technical skills",
  "core skills",
  "key skills",
  "skills & tools",
  "skills and tools",
  "skills",
  "technologies",
  "competencies",
];

const SECTION_BOUNDARIES = [
  "experience",
  "employment",
  "work history",
  "education",
  "projects",
  "certifications",
  "summary",
  "profile",
  "languages",
  "interests",
  "references",
  "achievements",
];

export type SupportedCvFormat = "pdf" | "docx";

export function detectCvFormat(fileName: string, mimeType: string): SupportedCvFormat | null {
  const lowerName = fileName.toLowerCase();
  if (mimeType === "application/pdf" || lowerName.endsWith(".pdf")) return "pdf";
  if (
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    lowerName.endsWith(".docx")
  ) {
    return "docx";
  }
  return null;
}

export async function extractCvText(buffer: Buffer, format: SupportedCvFormat): Promise<string> {
  if (format === "docx") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
  const { default: parsePdf } = (await import("pdf-parse/lib/pdf-parse.js")) as {
    default: (data: Buffer) => Promise<{ text: string }>;
  };
  const result = await parsePdf(buffer);
  return result.text;
}

function normalize(text: string) {
  return text.replace(/\r\n?/g, "\n").replace(/[\t\u00a0]+/g, " ");
}

function findEmail(text: string) {
  const match = text.match(/[\w.+-]+@[\w-]+\.[\w.-]{2,}/);
  return match ? match[0] : "";
}

function looksLikeName(line: string) {
  if (line.length < 4 || line.length > 60) return false;
  if (/[@\d]/.test(line)) return false;
  if (/(curriculum vitae|resume|cv)$/i.test(line.trim())) return false;
  const words = line.trim().split(/\s+/);
  if (words.length < 2 || words.length > 4) return false;
  return words.every((word) => /^[A-Z][A-Za-z'’.-]*$/.test(word) || /^[A-Z.'’-]+$/.test(word));
}

function findName(lines: string[]) {
  const candidate = lines.slice(0, 12).find(looksLikeName);
  if (!candidate) return "";
  return candidate
    .trim()
    .split(/\s+/)
    .map((word) => (word === word.toUpperCase() ? word.charAt(0) + word.slice(1).toLowerCase() : word))
    .join(" ");
}

function isSectionBoundary(line: string) {
  const value = line.trim().toLowerCase().replace(/[:•\-–]/g, "").trim();
  if (!value || value.length > 40) return false;
  return SECTION_BOUNDARIES.some((boundary) => value === boundary || value.startsWith(`${boundary} `));
}

function findSkills(lines: string[]) {
  const headingIndex = lines.findIndex((line) => {
    const value = line.trim().toLowerCase().replace(/[:•]/g, "").trim();
    return SKILL_SECTION_HEADINGS.includes(value);
  });
  if (headingIndex === -1) return [];

  const collected: string[] = [];
  for (const line of lines.slice(headingIndex + 1, headingIndex + 15)) {
    if (!line.trim()) continue;
    if (isSectionBoundary(line)) break;
    collected.push(line);
  }

  return Array.from(
    new Set(
      collected
        .join(",")
        .split(/[,;|•·\u2022]/)
        .map((entry) => entry.replace(/^[-–\s]+/, "").trim())
        .filter((entry) => entry.length >= 2 && entry.length <= 40 && !/^\d+$/.test(entry)),
    ),
  ).slice(0, 25);
}

function findExperienceYears(text: string) {
  const explicit = text.match(/(\d{1,2})(?:\.\d)?\+?\s*(?:\+)?\s*years?(?:'|’)?\s*(?:of\s+)?(?:professional\s+|relevant\s+|industry\s+)?experience/i);
  if (explicit) {
    const value = Number(explicit[1]);
    if (!Number.isNaN(value) && value > 0 && value <= 60) return value;
  }

  const ranges = [...text.matchAll(/(19|20)\d{2}\s*[-–—to]{1,3}\s*((19|20)\d{2}|present|current)/gi)];
  if (!ranges.length) return 0;

  const currentYear = new Date().getFullYear();
  let earliest = currentYear;
  let latest = 0;
  for (const range of ranges) {
    const start = Number(range[0].slice(0, 4));
    const endToken = range[2].toLowerCase();
    const end = endToken === "present" || endToken === "current" ? currentYear : Number(endToken);
    if (start >= 1950 && start <= currentYear) earliest = Math.min(earliest, start);
    if (end >= 1950 && end <= currentYear) latest = Math.max(latest, end);
  }
  const span = latest - earliest;
  return span > 0 && span <= 60 ? span : 0;
}

export function extractProfileFacts(rawText: string, fileName: string): ParsedCvFacts {
  const text = normalize(rawText);
  const lines = text.split("\n").map((line) => line.trim());

  const name = findName(lines);
  const email = findEmail(text);
  const skills = findSkills(lines);
  const experienceYears = findExperienceYears(text);

  const extractedFields = [
    name ? "name" : null,
    email ? "email" : null,
    skills.length ? "skills" : null,
    experienceYears ? "experienceYears" : null,
  ].filter((value): value is string => Boolean(value));

  return { name, email, skills, experienceYears, fileName, rawText: text, extractedFields };
}

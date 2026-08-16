import { AuthenticityStatus } from "@/generated/prisma/enums";
import { findExcerpt, hostnameOf } from "@/lib/jobs/text";

export type AuthenticityEvidenceItem = {
  category: "positive" | "risk";
  claim: string;
  excerpt?: string;
  weight: number;
};

export type AuthenticityResult = {
  status: AuthenticityStatus;
  score: number;
  confidence: number;
  riskFlags: string[];
  evidence: AuthenticityEvidenceItem[];
};

const FREE_EMAIL_DOMAINS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "protonmail.com", "aol.com"];

const RISK_PATTERNS: ReadonlyArray<{ flag: string; pattern: RegExp; weight: number; claim: string }> = [
  { flag: "UPFRONT_PAYMENT", pattern: /\b(registration|processing|visa|training|security)\s+fee\b|\bpay (a )?(fee|deposit)\b/i, weight: 40, claim: "Posting asks the candidate for an upfront payment." },
  { flag: "MESSAGING_APP_HIRING", pattern: /\b(whatsapp|telegram|signal)\b[^\n]{0,40}\b(interview|apply|contact|chat)\b|\b(interview|apply|contact)\b[^\n]{0,40}\b(whatsapp|telegram|signal)\b/i, weight: 30, claim: "Hiring process is run through a consumer messaging app." },
  { flag: "NO_EXPERIENCE_HIGH_PAY", pattern: /\bno experience (needed|required)\b/i, weight: 20, claim: "Promises high pay with no experience requirement." },
  { flag: "GUARANTEED_VISA", pattern: /\b(guaranteed|100%)\s+(visa|job|placement|sponsorship)\b/i, weight: 30, claim: "Guarantees a visa, job, or placement outcome." },
  { flag: "PERSONAL_DATA_UPFRONT", pattern: /\b(send|share|provide)\b[^\n]{0,40}\b(passport copy|bank (account|details)|id card copy)\b/i, weight: 35, claim: "Requests sensitive personal or bank details before an offer." },
  { flag: "URGENCY_PRESSURE", pattern: /\b(immediate joining|urgent hiring|apply within 24 hours|limited seats)\b/i, weight: 12, claim: "Uses artificial urgency language." },
  { flag: "CRYPTO_PAYMENT", pattern: /\b(bitcoin|usdt|crypto (wallet|payment))\b/i, weight: 35, claim: "Mentions cryptocurrency payments." },
  { flag: "VAGUE_DESCRIPTION", pattern: /^[\s\S]{0,300}$/, weight: 15, claim: "Job description is too short to verify meaningful detail." },
];

const POSITIVE_PATTERNS: ReadonlyArray<{ claim: string; pattern: RegExp; weight: number }> = [
  { claim: "Structured responsibilities are described.", pattern: /\b(responsibilities|what you.ll do|your role|aufgaben)\b/i, weight: 8 },
  { claim: "Explicit qualification requirements are listed.", pattern: /\b(requirements|qualifications|your profile|profil)\b/i, weight: 8 },
  { claim: "A salary or salary range is stated.", pattern: /\b(salary|compensation|gehalt|package)\b/i, weight: 6 },
  { claim: "Named benefits or working conditions are described.", pattern: /\b(benefits|pension|annual leave|health insurance|holiday allowance)\b/i, weight: 6 },
  { claim: "A registered company identifier or address is present.", pattern: /\b(company (number|registration)|vat|handelsregister|registered office)\b/i, weight: 8 },
  { claim: "An equal-opportunity or legal statement is present.", pattern: /\b(equal opportunit|gdpr|data protection|diversity statement)\b/i, weight: 6 },
];

export function scoreAuthenticity(job: {
  description: string;
  companyName: string;
  canonicalUrl?: string | null;
  applicationUrl?: string | null;
  salaryMin?: number | null;
  postedAt?: Date | null;
  sourceType?: string | null;
}): AuthenticityResult {
  const text = job.description;
  const evidence: AuthenticityEvidenceItem[] = [];
  const riskFlags: string[] = [];
  let score = 55;

  for (const risk of RISK_PATTERNS) {
    if (risk.flag === "VAGUE_DESCRIPTION" ? text.length < 300 : risk.pattern.test(text)) {
      riskFlags.push(risk.flag);
      score -= risk.weight;
      evidence.push({ category: "risk", claim: risk.claim, excerpt: findExcerpt(text, risk.pattern), weight: risk.weight });
    }
  }

  for (const positive of POSITIVE_PATTERNS) {
    if (positive.pattern.test(text)) {
      score += positive.weight;
      evidence.push({ category: "positive", claim: positive.claim, excerpt: findExcerpt(text, positive.pattern), weight: positive.weight });
    }
  }

  const host = hostnameOf(job.applicationUrl ?? job.canonicalUrl);
  if (host) {
    const isFreeMailHost = FREE_EMAIL_DOMAINS.some((domain) => host.endsWith(domain));
    if (isFreeMailHost) {
      riskFlags.push("FREE_EMAIL_CONTACT");
      score -= 20;
      evidence.push({ category: "risk", claim: `Applications are routed through a free consumer domain (${host}).`, weight: 20 });
    } else {
      score += 8;
      evidence.push({ category: "positive", claim: `Application URL resolves to ${host}.`, weight: 8 });
    }
  } else {
    riskFlags.push("NO_APPLICATION_URL");
    evidence.push({ category: "risk", claim: "No application or source URL was provided with the posting.", weight: 10 });
    score -= 10;
  }

  if (FREE_EMAIL_DOMAINS.some((domain) => new RegExp(`[\\w.+-]+@${domain.replace(".", "\\.")}`, "i").test(text))) {
    riskFlags.push("FREE_EMAIL_CONTACT");
    score -= 15;
    evidence.push({ category: "risk", claim: "Contact email uses a free consumer mailbox rather than a company domain.", weight: 15 });
  }

  if (job.sourceType === "OFFICIAL_API" || job.sourceType === "GOVERNMENT_PORTAL") {
    score += 12;
    evidence.push({ category: "positive", claim: "Posting came from an official API or government portal source.", weight: 12 });
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const confidence = Math.max(20, Math.min(95, 40 + evidence.length * 7));
  const status = riskFlags.some((flag) => ["UPFRONT_PAYMENT", "PERSONAL_DATA_UPFRONT", "CRYPTO_PAYMENT", "GUARANTEED_VISA"].includes(flag))
    ? AuthenticityStatus.HIGH_RISK
    : score >= 80
      ? AuthenticityStatus.VERIFIED
      : score >= 65
        ? AuthenticityStatus.LIKELY_GENUINE
        : score >= 45
          ? AuthenticityStatus.NEEDS_REVIEW
          : AuthenticityStatus.HIGH_RISK;

  return { status, score, confidence, riskFlags: [...new Set(riskFlags)], evidence };
}

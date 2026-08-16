export type CvSectionId =
  | "personalDetails"
  | "personalStatement"
  | "summary"
  | "skills"
  | "skillMatrix"
  | "competencies"
  | "experience"
  | "education"
  | "certifications"
  | "projects"
  | "languages"
  | "achievements"
  | "references"
  | "availability";

export type CvCountryFormat = {
  id: string;
  label: string;
  countryCodes: string[];
  documentName: string;
  locale: string;
  style: "tabular" | "narrative" | "ats" | "minimalist" | "competency";
  maxPages: number;
  includePhoto: boolean;
  accentColor: string;
  headings: Partial<Record<CvSectionId, string>>;
  sectionOrder: CvSectionId[];
  personalDetailFields: Array<"nationality" | "visaStatus" | "noticePeriod" | "dateOfBirth" | "maritalStatus" | "locationPreference" | "workAuthorization">;
  dateFormat: "MM/YYYY" | "MMM YYYY" | "YYYY-MM";
  rules: string[];
};

export const CV_COUNTRY_FORMATS: readonly CvCountryFormat[] = [
  {
    id: "de-lebenslauf",
    label: "Germany — Lebenslauf",
    countryCodes: ["DE", "AT"],
    documentName: "Lebenslauf",
    locale: "de-DE",
    style: "tabular",
    maxPages: 2,
    includePhoto: true,
    accentColor: "#0f766e",
    headings: {
      personalDetails: "Persönliche Daten",
      summary: "Kurzprofil",
      experience: "Berufserfahrung",
      education: "Ausbildung",
      skills: "Kenntnisse",
      certifications: "Zertifikate",
      languages: "Sprachkenntnisse",
      projects: "Projekte",
      references: "Referenzen",
    },
    sectionOrder: ["personalDetails", "summary", "experience", "education", "skills", "certifications", "languages", "projects"],
    personalDetailFields: ["nationality", "dateOfBirth", "workAuthorization"],
    dateFormat: "MM/YYYY",
    rules: [
      "Tabular two-column layout with continuous, gap-free reverse-chronological work history.",
      "Language proficiencies are stated with CEFR-style levels.",
      "A professional photo is customary and permitted.",
    ],
  },
  {
    id: "uk-cv",
    label: "United Kingdom — CV",
    countryCodes: ["GB"],
    documentName: "CV",
    locale: "en-GB",
    style: "narrative",
    maxPages: 2,
    includePhoto: false,
    accentColor: "#1d4ed8",
    headings: {
      personalStatement: "Personal statement",
      experience: "Professional experience",
      education: "Education",
      skills: "Key skills",
      certifications: "Certifications",
      achievements: "Key achievements",
      references: "References",
    },
    sectionOrder: ["personalStatement", "skills", "experience", "education", "certifications", "achievements", "references"],
    personalDetailFields: ["workAuthorization"],
    dateFormat: "MMM YYYY",
    rules: [
      "Two pages maximum with a narrative personal statement at the top.",
      "No photo, date of birth, marital status, or nationality.",
      "References available on request unless the employer asked for them.",
    ],
  },
  {
    id: "us-ca-resume",
    label: "USA / Canada — ATS Resume",
    countryCodes: ["US", "CA"],
    documentName: "Resume",
    locale: "en-US",
    style: "ats",
    maxPages: 1,
    includePhoto: false,
    accentColor: "#111827",
    headings: {
      summary: "Professional Summary",
      skills: "Skills",
      experience: "Professional Experience",
      education: "Education",
      certifications: "Certifications",
      projects: "Projects",
    },
    sectionOrder: ["summary", "skills", "experience", "education", "certifications", "projects"],
    personalDetailFields: ["workAuthorization"],
    dateFormat: "MMM YYYY",
    rules: [
      "One page, single column, standard ATS headings and no tables or graphics.",
      "No photo, age, marital status, or nationality.",
      "Achievements are quantified with metrics.",
    ],
  },
  {
    id: "gulf-cv",
    label: "UAE / Qatar / Kuwait / Saudi Arabia — Gulf CV",
    countryCodes: ["AE", "QA", "KW", "SA", "BH", "OM"],
    documentName: "CV",
    locale: "en-AE",
    style: "narrative",
    maxPages: 3,
    includePhoto: true,
    accentColor: "#b45309",
    headings: {
      personalDetails: "Personal Details",
      summary: "Career Summary",
      experience: "Work Experience",
      education: "Education",
      skills: "Core Skills",
      certifications: "Certifications",
      languages: "Languages",
      availability: "Availability & Preferences",
      references: "References",
    },
    sectionOrder: ["personalDetails", "summary", "skills", "experience", "education", "certifications", "languages", "availability", "references"],
    personalDetailFields: ["nationality", "visaStatus", "noticePeriod", "locationPreference", "maritalStatus", "dateOfBirth"],
    dateFormat: "MMM YYYY",
    rules: [
      "Nationality, visa status, notice period, and location preference are expected.",
      "A photo is commonly accepted in the Gulf market.",
      "Include availability to join and willingness to relocate.",
    ],
  },
  {
    id: "anz-cv",
    label: "New Zealand / Australia — Competency CV",
    countryCodes: ["NZ", "AU"],
    documentName: "CV",
    locale: "en-NZ",
    style: "competency",
    maxPages: 3,
    includePhoto: false,
    accentColor: "#047857",
    headings: {
      summary: "Professional profile",
      competencies: "Key competencies",
      achievements: "Key achievements",
      experience: "Employment history",
      education: "Education and training",
      certifications: "Licences and certifications",
      references: "Referees",
      availability: "Work rights and availability",
    },
    sectionOrder: ["summary", "competencies", "achievements", "experience", "education", "certifications", "availability", "references"],
    personalDetailFields: ["workAuthorization", "visaStatus"],
    dateFormat: "MMM YYYY",
    rules: [
      "Competency-led structure with detailed, evidence-backed achievements.",
      "Named referees with contact details are expected.",
      "State current work rights or visa status for the country.",
    ],
  },
  {
    id: "nordic-cv",
    label: "Norway / Sweden / Finland / Switzerland — Minimalist CV",
    countryCodes: ["NO", "SE", "FI", "DK", "CH"],
    documentName: "CV",
    locale: "en-GB",
    style: "minimalist",
    maxPages: 2,
    includePhoto: false,
    accentColor: "#334155",
    headings: {
      summary: "Profile",
      skillMatrix: "Skill matrix",
      experience: "Experience",
      education: "Education",
      certifications: "Certifications",
      languages: "Languages",
      references: "References",
    },
    sectionOrder: ["summary", "skillMatrix", "experience", "education", "certifications", "languages", "references"],
    personalDetailFields: ["workAuthorization"],
    dateFormat: "YYYY-MM",
    rules: [
      "Clean minimalist typography with generous whitespace.",
      "Skills are presented as a matrix with proficiency and years.",
      "Concise factual entries without marketing language.",
    ],
  },
  {
    id: "ie-cv",
    label: "Ireland — EU standard CV",
    countryCodes: ["IE"],
    documentName: "CV",
    locale: "en-IE",
    style: "narrative",
    maxPages: 2,
    includePhoto: false,
    accentColor: "#15803d",
    headings: {
      summary: "Profile",
      skills: "Core skills",
      experience: "Work experience",
      education: "Education",
      certifications: "Certifications",
      languages: "Languages",
      achievements: "Impact highlights",
      references: "References",
    },
    sectionOrder: ["summary", "skills", "experience", "achievements", "education", "certifications", "languages", "references"],
    personalDetailFields: ["workAuthorization"],
    dateFormat: "MMM YYYY",
    rules: [
      "EU standard structure with concise, metric-led impact statements.",
      "Two pages maximum and no photo.",
      "State EU work authorisation or permit route where relevant.",
    ],
  },
];

export const DEFAULT_CV_FORMAT_ID = "uk-cv";

export function getCvFormat(formatId: string) {
  return CV_COUNTRY_FORMATS.find((format) => format.id === formatId);
}

export function getCvFormatForCountry(countryCode?: string | null) {
  if (!countryCode) return undefined;
  const upper = countryCode.toUpperCase();
  return CV_COUNTRY_FORMATS.find((format) => format.countryCodes.includes(upper));
}

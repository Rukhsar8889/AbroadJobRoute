export type CvBlock =
  | { kind: "text"; text: string }
  | { kind: "bullets"; items: string[] }
  | { kind: "keyValues"; rows: Array<{ label: string; value: string }> }
  | { kind: "timeline"; entries: Array<{ period: string; title: string; subtitle?: string; location?: string; description?: string; bullets: string[] }> }
  | { kind: "matrix"; rows: Array<{ label: string; value: string }> };

export type CvSection = { heading: string; blocks: CvBlock[] };

export type CvDocument = {
  formatId: string;
  countryCode: string;
  countryLabel: string;
  locale: string;
  header: {
    name: string;
    title?: string;
    contactLines: string[];
    personalDetails: Array<{ label: string; value: string }>;
    photoUrl?: string;
  };
  sections: CvSection[];
  layout: {
    style: "tabular" | "narrative" | "ats" | "minimalist" | "competency";
    maxPages: number;
    includePhoto: boolean;
    accentColor: string;
  };
  compliance: {
    rules: string[];
    warnings: string[];
  };
};

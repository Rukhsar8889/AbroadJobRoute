export const SKILL_DICTIONARY: ReadonlyArray<{ name: string; aliases: string[]; category: string }> = [
  { name: "TypeScript", aliases: ["typescript", "ts"], category: "language" },
  { name: "JavaScript", aliases: ["javascript", "js", "es6"], category: "language" },
  { name: "Python", aliases: ["python"], category: "language" },
  { name: "Java", aliases: ["java"], category: "language" },
  { name: "C#", aliases: ["c#", ".net", "dotnet"], category: "language" },
  { name: "Go", aliases: ["golang"], category: "language" },
  { name: "PHP", aliases: ["php", "laravel"], category: "language" },
  { name: "Ruby", aliases: ["ruby", "rails"], category: "language" },
  { name: "SQL", aliases: ["sql", "postgres", "postgresql", "mysql", "mssql"], category: "data" },
  { name: "React", aliases: ["react", "react.js", "reactjs"], category: "frontend" },
  { name: "Next.js", aliases: ["next.js", "nextjs"], category: "frontend" },
  { name: "Angular", aliases: ["angular"], category: "frontend" },
  { name: "Vue", aliases: ["vue", "vue.js", "nuxt"], category: "frontend" },
  { name: "Node.js", aliases: ["node", "node.js", "nodejs", "express"], category: "backend" },
  { name: "Django", aliases: ["django"], category: "backend" },
  { name: "Spring", aliases: ["spring", "spring boot"], category: "backend" },
  { name: "AWS", aliases: ["aws", "amazon web services"], category: "cloud" },
  { name: "Azure", aliases: ["azure"], category: "cloud" },
  { name: "Google Cloud", aliases: ["gcp", "google cloud"], category: "cloud" },
  { name: "Docker", aliases: ["docker", "containers"], category: "devops" },
  { name: "Kubernetes", aliases: ["kubernetes", "k8s"], category: "devops" },
  { name: "Terraform", aliases: ["terraform"], category: "devops" },
  { name: "CI/CD", aliases: ["ci/cd", "continuous integration", "github actions", "gitlab ci", "jenkins"], category: "devops" },
  { name: "Kafka", aliases: ["kafka"], category: "data" },
  { name: "Spark", aliases: ["spark", "pyspark"], category: "data" },
  { name: "Airflow", aliases: ["airflow"], category: "data" },
  { name: "Power BI", aliases: ["power bi", "powerbi"], category: "data" },
  { name: "Tableau", aliases: ["tableau"], category: "data" },
  { name: "Machine Learning", aliases: ["machine learning", "ml", "pytorch", "tensorflow", "scikit-learn"], category: "ai" },
  { name: "Data Analysis", aliases: ["data analysis", "analytics", "statistics"], category: "data" },
  { name: "Project Management", aliases: ["project management", "pmp", "prince2"], category: "delivery" },
  { name: "Agile", aliases: ["agile", "scrum", "kanban", "safe"], category: "delivery" },
  { name: "Product Management", aliases: ["product management", "product owner", "roadmap"], category: "delivery" },
  { name: "Accounting", aliases: ["accounting", "ifrs", "acca", "bookkeeping"], category: "finance" },
  { name: "Nursing", aliases: ["nursing", "registered nurse", "rn"], category: "healthcare" },
  { name: "Mechanical Engineering", aliases: ["mechanical engineering", "autocad", "solidworks"], category: "engineering" },
  { name: "Electrical Engineering", aliases: ["electrical engineering", "plc", "scada"], category: "engineering" },
  { name: "Civil Engineering", aliases: ["civil engineering", "structural design"], category: "engineering" },
  { name: "Customer Support", aliases: ["customer support", "customer service", "helpdesk", "service desk"], category: "operations" },
  { name: "Sales", aliases: ["sales", "business development", "account executive"], category: "commercial" },
  { name: "Marketing", aliases: ["marketing", "seo", "content marketing", "campaigns"], category: "commercial" },
  { name: "QA Testing", aliases: ["qa", "quality assurance", "test automation", "selenium", "cypress", "playwright"], category: "quality" },
  { name: "Cybersecurity", aliases: ["cyber security", "cybersecurity", "soc", "penetration testing", "iso 27001"], category: "security" },
  { name: "Logistics", aliases: ["logistics", "supply chain", "warehouse"], category: "operations" },
  { name: "Teaching", aliases: ["teaching", "lecturer", "curriculum"], category: "education" },
  { name: "Hospitality", aliases: ["hospitality", "chef", "front office", "housekeeping"], category: "hospitality" },
];

export function extractSkills(text: string): string[] {
  const haystack = ` ${text.toLowerCase()} `;
  const found = new Set<string>();
  for (const skill of SKILL_DICTIONARY) {
    for (const alias of skill.aliases) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(haystack)) {
        found.add(skill.name);
        break;
      }
    }
  }
  return [...found];
}

export function canonicalSkill(value: string): string {
  const lowered = value.trim().toLowerCase();
  const match = SKILL_DICTIONARY.find((skill) => skill.name.toLowerCase() === lowered || skill.aliases.includes(lowered));
  return match?.name ?? value.trim();
}

// A transparent, heuristic ATS-style scorer, modeled on how real applicant
// tracking systems actually work rather than plain keyword overlap:
//
//   1. Hard skills / keyword coverage (weighted: "required" > "nice to have")
//   2. Job title alignment
//   3. Required years of experience (a hard filter in real ATS, not just a
//      scored factor — a clear miss caps the overall score)
//   4. Education level match (also a hard filter when the JD states one)
//   5. Certifications mentioned in the JD
//   6. Section/formatting structure (standard headers, parseable content)
//   7. Quantified impact (numbers/results in bullet points)
//
// Still a simplified heuristic, not a certified ATS product — but it no
// longer scores purely on "how many buzzwords overlap," which is why a
// generic match no longer floors out at a fluke 100.

export const SKILL_DICTIONARY: string[] = [
  // Languages
  "python", "java", "javascript", "typescript", "c#", "c++", "c", "go", "golang",
  "rust", "php", "ruby", "swift", "kotlin", "scala", "r", "sql", "html", "css",
  "bash", "shell scripting", "matlab",
  // Frontend
  "react", "angular", "vue", "next.js", "nextjs", "svelte", "redux", "tailwind",
  "webpack", "vite",
  // Backend / frameworks
  "node.js", "nodejs", "express", "spring", "spring boot", "django", "flask",
  "fastapi", ".net", "dotnet", "asp.net", "laravel", "rails", "nestjs",
  // Data / databases
  "sql server", "postgresql", "postgres", "mysql", "mongodb", "nosql",
  "firebase", "firestore", "redis", "elasticsearch", "bigquery", "dynamodb",
  "data warehouse", "etl",
  // Cloud / infra
  "aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "terraform",
  "ci/cd", "jenkins", "github actions", "gitlab ci", "devops", "linux",
  // APIs / architecture
  "rest", "rest api", "graphql", "microservices", "grpc", "websocket",
  "event-driven", "kafka", "rabbitmq", "message queue",
  // AI / ML
  "machine learning", "deep learning", "artificial intelligence", "ai", "ml",
  "nlp", "llm", "rag", "mcp", "generative ai", "prompt engineering",
  "agentic", "computer vision", "tensorflow", "pytorch", "scikit-learn",
  "langchain", "opencv",
  // Tools / practices
  "git", "github", "gitlab", "jira", "confluence", "agile", "scrum", "kanban",
  "unit testing", "test-driven development", "tdd", "code review",
  "software architecture", "design patterns", "object-oriented programming",
  "oop", "data structures", "algorithms",
  // Domains
  "unity", "unreal", "android", "ios", "mobile development", "embedded systems",
  "robotics", "ros", "signal processing", "audio processing", "computer graphics",
  // Soft / role signals
  "communication", "teamwork", "leadership", "mentoring", "stakeholder management",
  "problem solving", "ownership", "self-starter",
];

// Acronym / full-term pairs. If a JD uses one side and the CV uses the
// other, that should still count as a match — this mirrors the "semantic
// relevance" step real ATS platforms use rather than requiring exact text.
const SYNONYMS: Record<string, string[]> = {
  ai: ["artificial intelligence"],
  ml: ["machine learning"],
  nlp: ["natural language processing"],
  seo: ["search engine optimization"],
  ui: ["user interface"],
  ux: ["user experience"],
  "ci/cd": ["continuous integration", "continuous deployment", "continuous delivery"],
  oop: ["object-oriented programming", "object oriented programming"],
  tdd: ["test-driven development", "test driven development"],
  api: ["application programming interface"],
  js: ["javascript"],
  ts: ["typescript"],
  k8s: ["kubernetes"],
  aws: ["amazon web services"],
  gcp: ["google cloud platform", "google cloud"],
  qa: ["quality assurance"],
  rest: ["representational state transfer"],
};

const KNOWN_CERTS: string[] = [
  "aws certified", "azure certified", "google cloud certified", "pmp",
  "project management professional", "scrum master", "csm", "cissp",
  "comptia security+", "security+", "itil", "six sigma", "ccna", "cka",
  "certified kubernetes administrator",
];

const DEGREE_RANK: { pattern: RegExp; rank: number; label: string }[] = [
  { pattern: /\b(phd|ph\.d|doctorate)\b/i, rank: 4, label: "PhD" },
  { pattern: /\b(master'?s?( of| in)?|m\.sc|msc|m\.eng|meng|mba)\b/i, rank: 3, label: "Master's" },
  { pattern: /\b(bachelor'?s?( of| in)?|b\.sc|bsc|b\.eng|beng|b\.a\b|ba\b)\b/i, rank: 2, label: "Bachelor's" },
  { pattern: /\b(associate'?s? degree)\b/i, rank: 1, label: "Associate's" },
];

export type CategoryResult = {
  key: string;
  label: string;
  weight: number;
  applicable: boolean;
  score: number; // 0-100, only meaningful when applicable
  detail: string;
};

export type ScoreResult = {
  score: number;
  band: "strong" | "moderate" | "weak";
  categories: CategoryResult[];
  standoutPoints: string[];
  missingPoints: string[];
  redFlags: string[];
  jdKeywords: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
};

function normalize(text: string): string {
  return ` ${text.toLowerCase().replace(/[\r\n]+/g, " ").replace(/\s+/g, " ")} `;
}

function stem(word: string): string {
  return word
    .replace(/(ing|ers|er|ies|ied|ion|ions|ed|es|s)$/i, (m, suffix) =>
      word.length - suffix.length >= 3 ? "" : m
    )
    .toLowerCase();
}

function termVariants(term: string): string[] {
  const variants = new Set<string>([term]);
  if (SYNONYMS[term]) SYNONYMS[term].forEach((v) => variants.add(v));
  for (const [abbr, fulls] of Object.entries(SYNONYMS)) {
    if (fulls.includes(term)) variants.add(abbr);
  }
  return [...variants];
}

function termPattern(term: string): RegExp {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i");
}

function containsTerm(normalizedText: string, term: string): boolean {
  return termVariants(term).some((variant) => termPattern(variant).test(normalizedText));
}

function findKeywordsIn(normalizedText: string): string[] {
  return SKILL_DICTIONARY.filter((term) => containsTerm(normalizedText, term));
}

// Terms near "required/must have/essential" are weighted higher than terms
// near "nice to have/preferred/bonus" — real ATS platforms prioritise the
// former heavily.
function isEmphasized(jdText: string, term: string): boolean {
  const idx = jdText.toLowerCase().indexOf(term.toLowerCase());
  if (idx === -1) return false;
  const windowStart = Math.max(0, idx - 120);
  const window = jdText.toLowerCase().slice(windowStart, idx);
  return /(required|must have|must-have|essential|minimum qualification)/i.test(window);
}

function isDeprioritized(jdText: string, term: string): boolean {
  const idx = jdText.toLowerCase().indexOf(term.toLowerCase());
  if (idx === -1) return false;
  const windowStart = Math.max(0, idx - 120);
  const window = jdText.toLowerCase().slice(windowStart, idx);
  return /(nice to have|preferred|bonus|plus if|a plus)/i.test(window);
}

function extractMaxYearsRequired(jdText: string): number | null {
  const matches = [...jdText.matchAll(/(\d{1,2})\+?\s*(?:years?|yrs?)\s*(?:of\s*)?experience/gi)];
  if (matches.length === 0) return null;
  return Math.max(...matches.map((m) => parseInt(m[1], 10)));
}

function estimateYearsInCv(cvText: string): number | null {
  const explicit = cvText.match(/(\d{1,2})\+?\s*(?:years?|yrs?)\s*(?:of\s*)?experience/i);
  if (explicit) return parseInt(explicit[1], 10);

  const years = [...cvText.matchAll(/\b(19[89]\d|20[0-4]\d)\b/g)].map((m) => parseInt(m[1], 10));
  const hasPresent = /\bpresent\b|\bcurrent\b/i.test(cvText);
  if (years.length === 0) return null;
  const min = Math.min(...years);
  const max = hasPresent ? new Date().getFullYear() : Math.max(...years);
  const span = max - min;
  return span > 0 && span < 50 ? span : null;
}

function detectDegree(text: string): { rank: number; label: string } | null {
  for (const d of DEGREE_RANK) {
    if (d.pattern.test(text)) return { rank: d.rank, label: d.label };
  }
  return null;
}

function detectSectionHeaders(cvText: string): { found: string[]; missing: string[] } {
  const lines = cvText.split(/\r?\n/).map((l) => l.trim());
  const checks: { key: string; pattern: RegExp }[] = [
    { key: "Experience", pattern: /^(work )?experience$|^employment( history)?$/i },
    { key: "Education", pattern: /^education$|^academic background$/i },
    { key: "Skills", pattern: /^(technical )?skills$/i },
  ];
  const found: string[] = [];
  for (const c of checks) {
    if (lines.some((l) => c.pattern.test(l))) found.push(c.key);
  }
  const missing = checks.map((c) => c.key).filter((k) => !found.includes(k));
  return { found, missing };
}

function quantifiedImpactRatio(cvText: string): { ratio: number; total: number } {
  const lines = cvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[-*•▪●]|^\d+[.)]/.test(l) && l.length > 0 && l.length < 300);
  if (lines.length === 0) return { ratio: 0, total: 0 };
  const quantified = lines.filter((l) => /\d/.test(l));
  return { ratio: quantified.length / lines.length, total: lines.length };
}

function extractLikelyTitle(text: string, maxLines: number): string {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, maxLines);
  const titlePattern =
    /(engineer|developer|manager|analyst|designer|specialist|scientist|architect|lead|consultant|coordinator|administrator|director)/i;
  const candidate = lines.find((l) => titlePattern.test(l) && l.length < 80);
  return candidate ?? lines[0] ?? "";
}

const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "of", "in", "at", "for", "to", "with", "on",
]);

function titleOverlap(jdTitle: string, cvTitle: string): number {
  const tokenize = (s: string) =>
    s
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length > 1 && !STOPWORDS.has(t));
  const jdTokens = new Set(tokenize(jdTitle));
  const cvTokens = new Set(tokenize(cvTitle));
  if (jdTokens.size === 0) return 1; // no title detected in JD, don't penalize
  const overlap = [...jdTokens].filter((t) => cvTokens.has(t)).length;
  return overlap / jdTokens.size;
}

function weightedComposite(categories: CategoryResult[]): number {
  const applicable = categories.filter((c) => c.applicable);
  const totalWeight = applicable.reduce((sum, c) => sum + c.weight, 0);
  if (totalWeight === 0) return 0;
  const weighted = applicable.reduce((sum, c) => sum + (c.score * c.weight) / totalWeight, 0);
  return Math.round(weighted);
}

export function scoreResume(cvText: string, jdText: string): ScoreResult {
  const normCv = normalize(cvText);
  const normJd = normalize(jdText);

  const jdKeywords = findKeywordsIn(normJd);
  const matchedKeywords = jdKeywords.filter((k) => containsTerm(normCv, k));
  const missingKeywords = jdKeywords.filter((k) => !matchedKeywords.includes(k));

  const redFlags: string[] = [];
  const standoutPoints: string[] = [];
  const missingPoints: string[] = [];

  // --- 1. Hard skills / keyword coverage, weighted by emphasis ---
  let keywordScore = 0;
  if (jdKeywords.length > 0) {
    let earned = 0;
    let possible = 0;
    for (const term of jdKeywords) {
      const weight = isEmphasized(jdText, term) ? 2 : isDeprioritized(jdText, term) ? 0.5 : 1;
      possible += weight;
      if (matchedKeywords.includes(term)) earned += weight;
    }
    keywordScore = possible > 0 ? Math.round((earned / possible) * 100) : 0;
  }
  const missedEmphasized = missingKeywords.filter((t) => isEmphasized(jdText, t));
  if (missedEmphasized.length > 0) {
    missingPoints.push(
      `Missing ${missedEmphasized.length} explicitly required skill${missedEmphasized.length > 1 ? "s" : ""}: ${missedEmphasized.slice(0, 5).join(", ")}`
    );
  }
  if (matchedKeywords.length >= 5) {
    standoutPoints.push(`Strong keyword overlap — ${matchedKeywords.length} matched terms including ${matchedKeywords.slice(0, 4).join(", ")}`);
  }

  // --- 2. Job title alignment ---
  const jdTitle = extractLikelyTitle(jdText, 6);
  const cvTitle = extractLikelyTitle(cvText, 15);
  const titleScore = Math.round(titleOverlap(jdTitle, cvTitle) * 100);
  if (titleScore >= 70) standoutPoints.push(`Job title aligns closely with "${jdTitle}"`);
  if (titleScore < 30 && jdTitle) missingPoints.push(`Your CV's title doesn't closely match the JD's "${jdTitle}"`);

  // --- 3. Required years of experience (hard filter) ---
  const yearsRequired = extractMaxYearsRequired(jdText);
  const yearsInCv = estimateYearsInCv(cvText);
  let experienceScore = 100;
  let experienceApplicable = yearsRequired !== null;
  let hardFilterFailed = false;
  if (yearsRequired !== null) {
    if (yearsInCv === null) {
      experienceScore = 40;
      missingPoints.push(`JD asks for ${yearsRequired}+ years of experience — couldn't find a clear experience duration in your CV`);
    } else if (yearsInCv + 1 < yearsRequired) {
      experienceScore = 20;
      hardFilterFailed = true;
      redFlags.push(
        `JD requires ${yearsRequired}+ years of experience; your CV suggests around ${yearsInCv}. Real ATS systems often filter this out as a hard requirement before any scoring happens.`
      );
    } else {
      experienceScore = 100;
      standoutPoints.push(`Meets the ${yearsRequired}+ years experience requirement`);
    }
  }

  // --- 4. Education (hard filter when JD states one) ---
  const jdDegree = detectDegree(jdText);
  const cvDegree = detectDegree(cvText);
  let educationScore = 100;
  const educationApplicable = jdDegree !== null;
  if (jdDegree) {
    if (!cvDegree) {
      educationScore = 30;
      missingPoints.push(`JD expects a ${jdDegree.label} degree — none detected in your CV`);
    } else if (cvDegree.rank < jdDegree.rank) {
      educationScore = 50;
      missingPoints.push(`JD expects a ${jdDegree.label} degree; your CV shows a ${cvDegree.label}`);
    } else {
      educationScore = 100;
    }
  }

  // --- 5. Certifications (only scored if JD mentions any) ---
  const jdCerts = KNOWN_CERTS.filter((c) => containsTerm(normJd, c));
  const cvCerts = jdCerts.filter((c) => containsTerm(normCv, c));
  const certsApplicable = jdCerts.length > 0;
  const certsScore = certsApplicable ? Math.round((cvCerts.length / jdCerts.length) * 100) : 100;
  if (certsApplicable && cvCerts.length < jdCerts.length) {
    missingPoints.push(`Missing certification(s) mentioned in the JD: ${jdCerts.filter((c) => !cvCerts.includes(c)).join(", ")}`);
  }

  // --- 6. Formatting / structure ---
  const { found: headersFound, missing: headersMissing } = detectSectionHeaders(cvText);
  let formattingScore = Math.round((headersFound.length / 3) * 100);
  if (cvText.trim().length < 200) {
    formattingScore = Math.min(formattingScore, 30);
    redFlags.push("Very little text was extracted from your CV — if this came from a file, it may contain tables, images, or text boxes that many real ATS parsers also can't read.");
  }
  if (/[►✦❖]/.test(cvText)) {
    redFlags.push("Your CV uses decorative bullet characters that some older ATS parsers render as question marks or skip entirely — plain -, •, or * are safer.");
  }
  if (headersMissing.length > 0) {
    missingPoints.push(`Standard section headers not detected: ${headersMissing.join(", ")} — ATS parsers match headings against a known list, so nonstandard labels (e.g. "My Journey" instead of "Experience") can get skipped.`);
  } else {
    standoutPoints.push("All standard section headers detected (Experience, Education, Skills)");
  }

  // --- 7. Quantified impact ---
  const { ratio: quantRatio, total: bulletCount } = quantifiedImpactRatio(cvText);
  const quantApplicable = bulletCount >= 3;
  const quantScore = Math.round(quantRatio * 100);
  if (quantApplicable && quantRatio < 0.3) {
    missingPoints.push("Few bullet points include numbers or measurable results — quantified impact (e.g. \"reduced load time by 40%\") scores better with most ATS-adjacent tools");
  } else if (quantApplicable && quantRatio >= 0.5) {
    standoutPoints.push("Good use of quantified, measurable results in bullet points");
  }

  const categories: CategoryResult[] = [
    { key: "keywords", label: "Hard skills & keywords", weight: 30, applicable: jdKeywords.length > 0, score: keywordScore, detail: `${matchedKeywords.length}/${jdKeywords.length} detected keywords matched` },
    { key: "title", label: "Job title alignment", weight: 10, applicable: Boolean(jdTitle), score: titleScore, detail: jdTitle ? `Compared against "${jdTitle}"` : "No clear title detected in JD" },
    { key: "experience", label: "Years of experience", weight: 15, applicable: experienceApplicable, score: experienceScore, detail: yearsRequired ? `JD asks for ${yearsRequired}+ years; CV suggests ~${yearsInCv ?? "unknown"}` : "No explicit experience requirement detected" },
    { key: "education", label: "Education level", weight: 10, applicable: educationApplicable, score: educationScore, detail: jdDegree ? `JD expects ${jdDegree.label}; CV shows ${cvDegree?.label ?? "no clear degree"}` : "No explicit degree requirement detected" },
    { key: "certs", label: "Certifications", weight: 5, applicable: certsApplicable, score: certsScore, detail: certsApplicable ? `${cvCerts.length}/${jdCerts.length} required certifications found` : "No certifications mentioned in JD" },
    { key: "formatting", label: "Formatting & structure", weight: 15, applicable: true, score: formattingScore, detail: `${headersFound.length}/3 standard section headers found` },
    { key: "quantified", label: "Quantified impact", weight: 15, applicable: quantApplicable, score: quantScore, detail: quantApplicable ? `${Math.round(quantRatio * 100)}% of bullet points include numbers` : "Not enough bullet points to assess" },
  ];

  let score = weightedComposite(categories);
  if (hardFilterFailed) {
    score = Math.min(score, 60);
  }

  const band: ScoreResult["band"] = score >= 75 ? "strong" : score >= 50 ? "moderate" : "weak";

  return {
    score,
    band,
    categories,
    standoutPoints,
    missingPoints,
    redFlags,
    jdKeywords,
    matchedKeywords,
    missingKeywords,
  };
}

// Exported for potential reuse/testing.
export { stem };

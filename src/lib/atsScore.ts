// A transparent, heuristic keyword/skill-overlap scorer.
// This is intentionally simple and honest about being a heuristic, not a
// certified ATS parser. Real ATS systems vary a lot, but keyword/skill
// overlap against the job description is the common thread across most of
// them, so this mirrors that approach rather than a specific vendor's tool.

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

export type ScoreResult = {
  score: number;
  jdKeywords: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
};

function normalize(text: string): string {
  return ` ${text.toLowerCase().replace(/[\r\n]+/g, " ")} `;
}

function findKeywordsIn(normalizedText: string): string[] {
  const found: string[] = [];
  for (const term of SKILL_DICTIONARY) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // word-ish boundaries; allow terms containing punctuation like c++ or ci/cd
    const pattern = new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i");
    if (pattern.test(normalizedText)) found.push(term);
  }
  return found;
}

export function scoreResume(cvText: string, jdText: string): ScoreResult {
  const normCv = normalize(cvText);
  const normJd = normalize(jdText);

  const jdKeywords = findKeywordsIn(normJd);
  const cvKeywords = new Set(findKeywordsIn(normCv));

  const matchedKeywords = jdKeywords.filter((k) => cvKeywords.has(k));
  const missingKeywords = jdKeywords.filter((k) => !cvKeywords.has(k));

  const score =
    jdKeywords.length === 0
      ? 0
      : Math.round((matchedKeywords.length / jdKeywords.length) * 100);

  return { score, jdKeywords, matchedKeywords, missingKeywords };
}

import type {
  FounderProfile,
  MatchedFounder,
  ScoreBreakdown,
  UserBackground,
} from "@/types";

const STAGE_ORDER: Record<FounderProfile["stage"], number> = {
  Seed: 1,
  "Series A": 2,
  Bootstrapped: 3,
  "Series B": 4,
  Growth: 5,
};

const TECH_ALIASES: Record<string, string> = {
  nextjs: "next.js",
  "next.js": "next.js",
  nodejs: "node.js",
  "node.js": "node.js",
  postgres: "postgresql",
  postgresql: "postgresql",
  ts: "typescript",
  typescript: "typescript",
  js: "javascript",
  javascript: "javascript",
  py: "python",
  python: "python",
  golang: "go",
  go: "go",
  k8s: "kubernetes",
  kubernetes: "kubernetes",
  reactjs: "react",
  react: "react",
  vuejs: "vue.js",
  "vue.js": "vue.js",
  "react native": "react native",
  genai: "ai/genai",
  llm: "ai/genai",
  llms: "ai/genai",
  "llm agents": "ai/genai",
  pytorch: "pytorch",
  fastapi: "fastapi",
  docker: "docker",
  aws: "aws",
  rust: "rust",
  graphql: "graphql",
  mongodb: "mongodb",
  redis: "redis",
  kafka: "kafka",
  java: "java",
  "c++": "c++",
};

function normalizeToken(input: string): string {
  const cleaned = input.trim().toLowerCase();
  return TECH_ALIASES[cleaned] ?? cleaned;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.#/\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

function buildTermFreq(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const token of tokens) {
    tf.set(token, (tf.get(token) ?? 0) + 1);
  }
  const len = tokens.length || 1;
  for (const [k, v] of tf.entries()) {
    tf.set(k, v / len);
  }
  return tf;
}

function computeTfIdfCosine(
  queryTokens: string[],
  docTokensList: string[][]
): number[] {
  const nDocs = docTokensList.length;
  const df = new Map<string, number>();

  for (const docTokens of docTokensList) {
    const unique = new Set(docTokens);
    for (const term of unique) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }

  const idf = (term: string) =>
    Math.log((nDocs + 1) / ((df.get(term) ?? 0) + 1)) + 1;

  const qTf = buildTermFreq(queryTokens);
  const qVec = new Map<string, number>();
  let qNorm = 0;
  for (const [term, tfVal] of qTf.entries()) {
    const w = tfVal * idf(term);
    qVec.set(term, w);
    qNorm += w * w;
  }
  qNorm = Math.sqrt(qNorm) || 1;

  return docTokensList.map((docTokens) => {
    const dTf = buildTermFreq(docTokens);
    let dot = 0;
    let dNorm = 0;
    for (const [term, tfVal] of dTf.entries()) {
      const w = tfVal * idf(term);
      dNorm += w * w;
      const qW = qVec.get(term);
      if (qW) {
        dot += w * qW;
      }
    }
    dNorm = Math.sqrt(dNorm) || 1;
    return dot / (qNorm * dNorm);
  });
}

export interface MatchFilters {
  search?: string;
  city?: string;
  sector?: string;
  stage?: string;
  hiringOnly?: boolean;
  sortBy?: "score" | "stage";
}

export function matchFounders(
  user: UserBackground,
  founders: FounderProfile[],
  filters?: MatchFilters
): MatchedFounder[] {
  const userTechSet = new Set(
    [
      ...user.extractedFromResume.skills,
      ...tokenize(user.freeTimeBuilderNote),
      ...tokenize(user.rawResumeText),
    ].map(normalizeToken)
  );

  const userDomainSet = new Set(
    [
      ...user.targetDomains,
      ...user.extractedFromAnswers.targetDomains,
      ...user.targetRoles,
    ].map((d) => d.toLowerCase().trim())
  );

  const userInterestText = [
    user.freeTimeBuilderNote,
    ...user.extractedFromAnswers.interests,
    ...user.extractedFromResume.projects,
    ...user.extractedFromResume.experience,
    ...user.extractedFromAnswers.location,
    user.collegeAndCity,
  ].join(" ");

  const queryTokens = tokenize(
    `${userInterestText} ${user.rawResumeText} ${user.targetDomains.join(" ")} ${user.extractedFromResume.skills.join(" ")}`
  );

  const docTokensList = founders.map((f) =>
    tokenize(
      [
        f.company,
        f.role,
        f.city,
        f.oneLiner,
        f.recentHook,
        f.sector.join(" "),
        f.techStack.join(" "),
        f.interests.join(" "),
        f.pastCompanies.join(" "),
      ].join(" ")
    )
  );

  const cosineScores = computeTfIdfCosine(queryTokens, docTokensList);

  const results: MatchedFounder[] = founders.map((founder, idx) => {
    // 1. Tech Stack Overlap (0-35)
    const sharedTech: string[] = [];
    for (const tech of founder.techStack) {
      const norm = normalizeToken(tech);
      if (userTechSet.has(norm)) {
        sharedTech.push(tech);
      }
    }
    const techRatio =
      founder.techStack.length > 0
        ? Math.min(1, sharedTech.length / Math.min(4, founder.techStack.length))
        : 0;
    const techStackOverlap = Math.round(techRatio * 35);

    // 2. Domain Alignment (0-30)
    const sharedDomains: string[] = [];
    for (const sec of founder.sector) {
      const secLower = sec.toLowerCase();
      const matched = Array.from(userDomainSet).some(
        (ud) =>
          secLower.includes(ud) ||
          ud.includes(secLower) ||
          (ud.includes("ai") && secLower.includes("ai")) ||
          (ud.includes("dev") && secLower.includes("dev")) ||
          (ud.includes("fintech") && secLower.includes("fintech")) ||
          (ud.includes("saas") && secLower.includes("saas")) ||
          (ud.includes("full-stack") &&
            (secLower.includes("saas") || secLower.includes("developer")))
      );
      if (matched) {
        sharedDomains.push(sec);
      }
    }
    const domainRatio =
      sharedDomains.length > 0
        ? Math.min(1, sharedDomains.length / Math.min(2, founder.sector.length))
        : 0;
    const domainAlignment = Math.round(domainRatio * 30);

    // 3. Background & TF-IDF Semantic Match (0-20)
    const sharedInterests = founder.interests.filter((interest) =>
      userInterestText.toLowerCase().includes(interest.toLowerCase().split(" ")[0])
    );
    const cityMatch = user.collegeAndCity
      .toLowerCase()
      .includes(founder.city.toLowerCase());
    const semanticScore = Math.min(14, Math.round(cosineScores[idx] * 32));
    const interestBonus = Math.min(4, sharedInterests.length * 2);
    const locationBonus = cityMatch ? 2 : 0;
    const backgroundMatch = Math.min(
      20,
      semanticScore + interestBonus + locationBonus
    );

    // 4. Hiring & Stage Signal (0-15)
    const hiringPts = founder.isHiring ? 10 : 3;
    const stagePts =
      founder.stage === "Seed"
        ? 5
        : founder.stage === "Series A" || founder.stage === "Bootstrapped"
          ? 4
          : founder.stage === "Series B"
            ? 3
            : 2;
    const hiringAndStageSignal = hiringPts + stagePts;

    const scoreBreakdown: ScoreBreakdown = {
      techStackOverlap,
      domainAlignment,
      backgroundMatch,
      hiringAndStageSignal,
    };

    const score = Math.min(
      99,
      Math.max(
        18,
        techStackOverlap +
          domainAlignment +
          backgroundMatch +
          hiringAndStageSignal
      )
    );

    // Build up to 3 crisp Why You Match tags
    const matchReasons: string[] = [];
    if (sharedTech.length >= 2) {
      matchReasons.push(`${sharedTech[0]} + ${sharedTech[1]}`);
    } else if (sharedTech.length === 1) {
      matchReasons.push(`${sharedTech[0]} Stack`);
    }

    if (sharedDomains.length > 0) {
      matchReasons.push(`${sharedDomains[0]} Focus`);
    }

    if (founder.isHiring) {
      matchReasons.push("Actively Hiring");
    } else if (sharedInterests.length > 0) {
      matchReasons.push(sharedInterests[0]);
    }

    if (matchReasons.length < 3 && cityMatch) {
      matchReasons.push(`${founder.city} Hub`);
    }
    if (matchReasons.length < 3) {
      matchReasons.push(`${founder.stage} Stage`);
    }

    return {
      founder,
      score,
      scoreBreakdown,
      matchReasons: matchReasons.slice(0, 3),
      sharedTech,
      sharedDomains,
      sharedInterests,
    };
  });

  // Apply filters
  let filtered = results;
  if (filters) {
    if (filters.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      filtered = filtered.filter(
        (m) =>
          m.founder.name.toLowerCase().includes(q) ||
          m.founder.company.toLowerCase().includes(q) ||
          m.founder.city.toLowerCase().includes(q) ||
          m.founder.oneLiner.toLowerCase().includes(q) ||
          m.founder.techStack.some((t) => t.toLowerCase().includes(q)) ||
          m.founder.sector.some((s) => s.toLowerCase().includes(q))
      );
    }
    if (filters.city && filters.city !== "All") {
      filtered = filtered.filter((m) => m.founder.city === filters.city);
    }
    if (filters.sector && filters.sector !== "All") {
      filtered = filtered.filter((m) =>
        m.founder.sector.includes(filters.sector!)
      );
    }
    if (filters.stage && filters.stage !== "All") {
      filtered = filtered.filter((m) => m.founder.stage === filters.stage);
    }
    if (filters.hiringOnly) {
      filtered = filtered.filter((m) => m.founder.isHiring);
    }
  }

  // Sort
  if (filters?.sortBy === "stage") {
    filtered.sort(
      (a, b) =>
        STAGE_ORDER[a.founder.stage] - STAGE_ORDER[b.founder.stage] ||
        b.score - a.score
    );
  } else {
    filtered.sort((a, b) => b.score - a.score);
  }

  return filtered;
}

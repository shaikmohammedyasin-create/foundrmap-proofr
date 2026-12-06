import type {
  AIMode,
  EmailTone,
  FounderProfile,
  TouchType,
  UserBackground,
} from "@/types";

export function detectActiveAIMode(): AIMode {
  if (process.env.OLLAMA_BASE_URL) {
    return "Ollama Local";
  }
  if (process.env.GROQ_API_KEY || process.env.HF_API_TOKEN) {
    return "Open-Source LLM";
  }
  return "Zero-Key Grounded Mode";
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 12000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenSourceLLM(
  systemPrompt: string,
  userPrompt: string
): Promise<{ text: string; providerUsed: AIMode; fallbackReason?: string }> {
  const reasons: string[] = [];

  // Tier 1: Local Ollama
  const ollamaUrl = process.env.OLLAMA_BASE_URL;
  if (ollamaUrl) {
    try {
      const model = process.env.OLLAMA_MODEL || "qwen2.5:7b";
      const res = await fetchWithTimeout(
        `${ollamaUrl.replace(/\/$/, "")}/api/chat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model,
            stream: false,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
          }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          message?: { content?: string };
        };
        const content = data.message?.content?.trim();
        if (content) {
          return { text: content, providerUsed: "Ollama Local" };
        }
      } else {
        reasons.push(`Ollama HTTP ${res.status}`);
      }
    } catch (err) {
      reasons.push(
        err instanceof Error && err.name === "AbortError"
          ? "Ollama 12s timeout"
          : "Ollama unreachable"
      );
    }
  }

  // Tier 2A: Groq Free Tier (open-source Qwen / GPT-OSS models)
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) {
    const groqModels = [
      process.env.GROQ_MODEL || "qwen/qwen3.8-27b",
      "openai/gpt-oss-20b",
    ];
    for (const model of groqModels) {
      try {
        const res = await fetchWithTimeout(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${groqKey}`,
            },
            body: JSON.stringify({
              model,
              temperature: 0.3,
              response_format: { type: "json_object" },
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt },
              ],
            }),
          }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            choices?: { message?: { content?: string } }[];
          };
          const content = data.choices?.[0]?.message?.content?.trim();
          if (content) {
            return { text: content, providerUsed: "Open-Source LLM" };
          }
        } else {
          reasons.push(`Groq (${model}) HTTP ${res.status}`);
        }
      } catch (err) {
        reasons.push(
          err instanceof Error && err.name === "AbortError"
            ? `Groq (${model}) 12s timeout`
            : `Groq (${model}) network error`
        );
      }
    }
  }

  // Tier 2B: Hugging Face Inference (Qwen/Qwen2.5-7B-Instruct)
  const hfToken = process.env.HF_API_TOKEN;
  if (hfToken) {
    try {
      const res = await fetchWithTimeout(
        "https://api-inference.huggingface.co/models/Qwen/Qwen2.5-7B-Instruct/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${hfToken}`,
          },
          body: JSON.stringify({
            model: "Qwen/Qwen2.5-7B-Instruct",
            temperature: 0.3,
            max_tokens: 500,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
          }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const content = data.choices?.[0]?.message?.content?.trim();
        if (content) {
          return { text: content, providerUsed: "Open-Source LLM" };
        }
      } else {
        reasons.push(`HF Inference HTTP ${res.status}`);
      }
    } catch (err) {
      reasons.push(
        err instanceof Error && err.name === "AbortError"
          ? "HF Inference 12s timeout"
          : "HF Inference network error"
      );
    }
  }

  if (reasons.length > 0) {
    console.warn("[FoundrMap AI Fallback]:", reasons.join("; "));
  }

  return {
    text: "",
    providerUsed: "Zero-Key Grounded Mode",
    fallbackReason: reasons.length > 0 ? reasons.join("; ") : undefined,
  };
}

const KNOWN_SKILLS = [
  "Python",
  "TypeScript",
  "JavaScript",
  "Next.js",
  "React",
  "React Native",
  "Node.js",
  "FastAPI",
  "Django",
  "Flask",
  "Go",
  "Rust",
  "Java",
  "Spring Boot",
  "C++",
  "PyTorch",
  "TensorFlow",
  "LangChain",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "ClickHouse",
  "Docker",
  "Kubernetes",
  "AWS",
  "GraphQL",
  "Tailwind CSS",
  "Vue.js",
  "Kafka",
  "OpenTelemetry",
];

function deterministicExtractResume(rawText: string): {
  name: string;
  email: string;
  education: string[];
  experience: string[];
  skills: string[];
  projects: string[];
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const emailMatch = rawText.match(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
  );
  const email = emailMatch ? emailMatch[0] : "";

  // First non-empty line without email/http/phone is usually the name
  let name = "Student Builder";
  for (const line of lines.slice(0, 5)) {
    if (
      !line.includes("@") &&
      !line.toLowerCase().includes("http") &&
      !/\d{7,}/.test(line) &&
      line.split(/\s+/).length <= 4 &&
      line.length >= 3
    ) {
      name = line.replace(/[^a-zA-Z\s.-]/g, "").trim() || name;
      break;
    }
  }

  const lower = rawText.toLowerCase();
  const skills = KNOWN_SKILLS.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(lower);
  });

  const education: string[] = [];
  const experience: string[] = [];
  const projects: string[] = [];

  for (const line of lines) {
    const l = line.toLowerCase();
    if (
      (l.includes("b.tech") ||
        l.includes("b.e.") ||
        l.includes("m.tech") ||
        l.includes("iit") ||
        l.includes("nit") ||
        l.includes("iiit") ||
        l.includes("bits") ||
        l.includes("university") ||
        l.includes("college")) &&
      education.length < 3 &&
      line.length < 110
    ) {
      education.push(line);
    } else if (
      (l.includes("intern") ||
        l.includes("engineer") ||
        l.includes("developer") ||
        l.includes("fellow")) &&
      experience.length < 4 &&
      line.length < 120
    ) {
      experience.push(line);
    } else if (
      (l.includes("built") ||
        l.includes("project") ||
        l.includes("created") ||
        l.includes("deployed") ||
        l.includes("open-source") ||
        l.includes("open source")) &&
      projects.length < 4 &&
      line.length < 130
    ) {
      projects.push(line);
    }
  }

  return {
    name,
    email,
    education: education.length > 0 ? education : ["Undergraduate / Early-Career Builder"],
    experience,
    skills: skills.length > 0 ? skills : ["Python", "TypeScript", "Next.js"],
    projects:
      projects.length > 0
        ? projects
        : lines.slice(1, 3).filter((l) => l.length > 15),
  };
}

export async function extractStructuredResume(
  rawText: string
): Promise<{
  name: string;
  email: string;
  education: string[];
  experience: string[];
  skills: string[];
  projects: string[];
  providerUsed: AIMode;
  fallbackReason?: string;
}> {
  const deterministic = deterministicExtractResume(rawText);

  const systemPrompt =
    "You are a precise resume parser. Extract ONLY facts explicitly present in the resume text. Return strict JSON with keys: name (string), email (string), education (string[]), experience (string[]), skills (string[]), projects (string[]). No markdown fences.";

  const llmRes = await callOpenSourceLLM(
    systemPrompt,
    `Resume text:\n${rawText.slice(0, 4500)}`
  );

  let fallbackReason = llmRes.fallbackReason;

  if (llmRes.text) {
    try {
      const cleaned = llmRes.text
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```$/i, "")
        .trim();
      const parsed = JSON.parse(cleaned) as Partial<typeof deterministic>;
      return {
        name: parsed.name || deterministic.name,
        email: parsed.email || deterministic.email,
        education:
          Array.isArray(parsed.education) && parsed.education.length > 0
            ? parsed.education.slice(0, 4)
            : deterministic.education,
        experience:
          Array.isArray(parsed.experience) && parsed.experience.length > 0
            ? parsed.experience.slice(0, 4)
            : deterministic.experience,
        skills:
          Array.isArray(parsed.skills) && parsed.skills.length > 0
            ? parsed.skills.slice(0, 12)
            : deterministic.skills,
        projects:
          Array.isArray(parsed.projects) && parsed.projects.length > 0
            ? parsed.projects.slice(0, 4)
            : deterministic.projects,
        providerUsed: llmRes.providerUsed,
      };
    } catch {
      fallbackReason = "Invalid JSON from LLM; used deterministic extractor";
      console.warn("[FoundrMap AI Fallback]:", fallbackReason);
    }
  }

  return {
    ...deterministic,
    providerUsed: "Zero-Key Grounded Mode",
    fallbackReason,
  };
}

function deterministicGenerateEmail(
  user: UserBackground,
  founder: FounderProfile,
  tone: EmailTone,
  touchType: TouchType = "initial"
): {
  subject: string;
  body: string;
  groundedFactsUsed: string[];
} {
  const firstName = founder.name.split(" ")[0] || founder.name;
  const userFirstName = user.name.split(" ")[0] || "I";
  const userSkills = user.extractedFromResume.skills;
  const sharedTech = founder.techStack.filter((t) =>
    userSkills.some((us) => us.toLowerCase() === t.toLowerCase())
  );

  const primaryTech =
    sharedTech.length > 0
      ? sharedTech.slice(0, 2).join(" & ")
      : userSkills.slice(0, 2).join(" & ") || "full-stack engineering";

  const userProject =
    user.extractedFromResume.projects[0] ||
    user.freeTimeBuilderNote ||
    `building ${primaryTech} projects`;

  const userCollege =
    user.collegeAndCity ||
    user.extractedFromResume.education[0] ||
    "engineering student";

  const targetRole = user.targetRoles[0] || "Engineering";

  const freshAngle =
    founder.interests[0] ||
    founder.techStack[0] ||
    founder.sector[0] ||
    "engineering";

  if (touchType === "followup_day3") {
    return {
      subject: `Re: Building with ${primaryTech} — ${founder.company}`,
      body: `Hi ${firstName},

Bumping my quick note from earlier this week in case it got buried. I've been exploring ${founder.company}'s work around ${freshAngle} and would still love to share my ${primaryTech} project (${userProject.slice(0, 65)}) if you're open to a brief look.

Best,
${user.name}`,
      groundedFactsUsed: [
        `Fresh angle: ${founder.company}'s focus on ${freshAngle}`,
        `Your project: ${userProject.slice(0, 80)}`,
      ],
    };
  }

  if (touchType === "followup_day7") {
    return {
      subject: `Quick follow-up — ${user.name} (${founder.company})`,
      body: `Hi ${firstName},

Sharing one quick proof-of-work update: I recently shipped ${userProject.slice(0, 70)}. Since ${founder.company} builds with ${primaryTech}, would love 10 minutes if a junior builder could help your team.

Best,
${user.name}`,
      groundedFactsUsed: [
        `Founder company: ${founder.company} (${founder.city})`,
        `Proof of work: ${userProject.slice(0, 80)}`,
      ],
    };
  }

  if (touchType === "followup_day14") {
    return {
      subject: `Closing the loop — ${user.name} (${founder.company})`,
      body: `Hi ${firstName},

Final note so I don't clutter your inbox — wishing you and the ${founder.company} team a great quarter ahead. Reach out anytime if ${primaryTech} help is useful.

Best,
${user.name}`,
      groundedFactsUsed: [
        `Founder company: ${founder.company} (${founder.city})`,
        `Your stack: ${primaryTech}`,
      ],
    };
  }

  const groundedFactsUsed: string[] = [
    `Founder hook: ${founder.recentHook}`,
    sharedTech.length > 0
      ? `Shared stack: ${sharedTech.join(", ")} (${founder.company} + your CV)`
      : `Your stack: ${userSkills.slice(0, 3).join(", ")}`,
    `Your background: ${userCollege} — ${userProject.slice(0, 80)}`,
  ];

  let subject = "";
  let body = "";

  if (tone === "Concise Technical") {
    subject = `${primaryTech} builder -> ${founder.company} (${founder.recentHook.split(" ").slice(0, 4).join(" ")})`;
    body = `Hi ${firstName},

I've been following ${founder.company} — especially ${founder.recentHook.charAt(0).toLowerCase() + founder.recentHook.slice(1)}

I'm ${user.name} (${userCollege}), and I spend most of my time building with ${primaryTech}. Recently, I worked on: ${userProject}.

${founder.isHiring ? `Saw ${founder.company} is hiring and would love to contribute on the ${targetRole} side.` : `Would love to learn how your team thinks about scaling ${founder.techStack.slice(0, 2).join(" and ")} at ${founder.company}.`} Happy to share my GitHub or a quick 2-minute demo if useful.

Best,
${userFirstName} (${user.name})`;
  } else if (tone === "Coffee Chat") {
    subject = `Quick question on ${founder.company} (${userCollege.split(",")[0]})`;
    body = `Hi ${firstName},

Hope your week in ${founder.city} is going well. I'm ${user.name}, currently at ${userCollege}, and I've been closely tracking ${founder.company}'s work — particularly ${founder.recentHook.charAt(0).toLowerCase() + founder.recentHook.slice(1)}

Outside coursework, I've been building with ${primaryTech} (${userProject}).

I know your calendar is packed, so no worries at all if now isn't a good time — but if you ever have 15 minutes for a quick virtual coffee chat, I'd love to hear how you approached early ${founder.sector[0] || "product"} decisions at ${founder.company}.

Warmly,
${user.name}`;
  } else {
    // Founder-to-Builder (default)
    subject = `Building with ${primaryTech} — huge fan of ${founder.company}`;
    body = `Hi ${firstName},

Loved seeing ${founder.company}'s recent milestone: ${founder.recentHook.charAt(0).toLowerCase() + founder.recentHook.slice(1)}

I'm ${user.name} (${userCollege}). Lately I've been focused on ${userProject} using ${primaryTech}. Because ${founder.company} is building in ${founder.sector.slice(0, 2).join(" & ")} with ${founder.techStack.slice(0, 3).join(", ")}, your architecture really resonated with me.

${founder.isHiring ? `I'd love to be considered for any early-career ${targetRole} roles or internships on your team` : `I'd love to stay on your radar for future ${targetRole} opportunities`} — I've attached my resume and can send over live demos anytime.

Best,
${user.name}`;
  }

  return {
    subject,
    body,
    groundedFactsUsed,
  };
}

export async function generateTailoredColdEmail(params: {
  userBackground: UserBackground;
  founder: FounderProfile;
  tone: EmailTone;
  touchType?: TouchType;
}): Promise<{
  subject: string;
  body: string;
  groundedFactsUsed: string[];
  providerUsed: AIMode;
  fallbackReason?: string;
}> {
  const { userBackground, founder, tone, touchType = "initial" } = params;
  const fallback = deterministicGenerateEmail(
    userBackground,
    founder,
    tone,
    touchType
  );

  const touchInstruction =
    touchType === "followup_day3"
      ? "TOUCH TYPE: Day 3 Follow-Up. Write a polite 40-60 word bump referencing the initial note plus 1 fresh angle from FOUNDER_PROFILE (e.g. interests or techStack)."
      : touchType === "followup_day7"
        ? "TOUCH TYPE: Day 7 Follow-Up. Write a concise 35-55 word proof-of-work follow-up highlighting a concrete project or skill from USER_BACKGROUND."
        : touchType === "followup_day14"
          ? "TOUCH TYPE: Day 14 Final Note. Write an ultra-short 25-45 word respectful break-up / close-the-loop note."
          : "TOUCH TYPE: Initial Cold Email. Length: 90 to 135 words.";

  const systemPrompt = `You write concise, high-trust cold emails from Indian students/early-career builders to startup founders in India.
${touchInstruction}
STRICT ANTI-HALLUCINATION RULES:
- ONLY reference facts explicitly provided in USER_BACKGROUND and FOUNDER_PROFILE.
- NEVER invent metrics, shared alumni ties, prior conversations, or unverified company news.
- Human, respectful, builder-to-builder tone. Zero buzzwords ("synergy", "disrupt", "rockstar", "humbled", "touch base").
- Return strict JSON: { "subject": string, "body": string, "groundedFactsUsed": string[] } with no markdown fences.`;

  const userPrompt = `TONE: ${tone}
USER_BACKGROUND:
- Name: ${userBackground.name}
- College/City: ${userBackground.collegeAndCity}
- Skills: ${userBackground.extractedFromResume.skills.join(", ")}
- Projects: ${userBackground.extractedFromResume.projects.join(" | ")}
- Experience: ${userBackground.extractedFromResume.experience.join(" | ")}
- Free-time builder note: ${userBackground.freeTimeBuilderNote}
- Target roles: ${userBackground.targetRoles.join(", ")}

FOUNDER_PROFILE:
- Name: ${founder.name} (${founder.role} at ${founder.company}, ${founder.city})
- Sector: ${founder.sector.join(", ")} | Stage: ${founder.stage} | Hiring: ${founder.isHiring}
- Tech Stack: ${founder.techStack.join(", ")}
- Interests: ${founder.interests.join(", ")}
- Recent Hook: ${founder.recentHook}`;

  const llmRes = await callOpenSourceLLM(systemPrompt, userPrompt);
  let fallbackReason = llmRes.fallbackReason;

  if (llmRes.text) {
    try {
      const cleaned = llmRes.text
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```$/i, "")
        .trim();
      const parsed = JSON.parse(cleaned) as {
        subject?: string;
        body?: string;
        groundedFactsUsed?: string[];
      };
      if (parsed.subject && parsed.body) {
        return {
          subject: parsed.subject.trim(),
          body: parsed.body.trim(),
          groundedFactsUsed:
            Array.isArray(parsed.groundedFactsUsed) &&
            parsed.groundedFactsUsed.length > 0
              ? parsed.groundedFactsUsed.slice(0, 4)
              : fallback.groundedFactsUsed,
          providerUsed: llmRes.providerUsed,
        };
      }
      fallbackReason = "Incomplete JSON fields from LLM; used grounded engine";
    } catch {
      fallbackReason = "Invalid JSON from LLM; used grounded engine";
      console.warn("[FoundrMap AI Fallback]:", fallbackReason);
    }
  }

  return {
    ...fallback,
    providerUsed: "Zero-Key Grounded Mode",
    fallbackReason,
  };
}

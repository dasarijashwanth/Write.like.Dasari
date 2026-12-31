import { plainText } from "./unicode.ts";

export interface HashtagGroups {
  all: string[];
  broad: string[];
  niche: string[];
  specific: string[];
  recommended: string[];
  keywords: string[];
}

const STOPWORDS = new Set([
  "a", "an", "the", "and", "or", "but", "if", "then", "else", "when", "at", "by", "for",
  "with", "about", "against", "between", "into", "through", "during", "before", "after",
  "above", "below", "to", "from", "up", "down", "in", "out", "on", "off", "over", "under",
  "again", "further", "once", "here", "there", "where", "why", "how", "all", "any", "both",
  "each", "few", "more", "most", "other", "some", "such", "no", "nor", "not", "only", "own",
  "same", "so", "than", "too", "very", "can", "will", "just", "should", "now", "also", "like",
  "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did",
  "it", "its", "this", "that", "these", "those", "i", "me", "my", "we", "our", "you", "your",
  "they", "them", "their", "he", "him", "his", "she", "her", "who", "what", "which", "whom",
  "would", "could", "might", "must", "shall", "get", "got", "one", "two", "three", "four",
  "five", "first", "last", "next", "new", "old", "make", "made", "take", "took", "give", "gave",
  "much", "many", "still", "even", "ever", "never", "always", "really", "actually", "literally",
  "things", "thing", "people", "person", "everyone", "someone", "nobody", "way", "ways", "day",
  "days", "week", "weeks", "month", "year", "years", "time", "times", "back", "going", "went",
  "know", "think", "thought", "said", "say", "says", "want", "wanted", "need", "needed", "use",
  "using", "used", "work", "working", "worked", "dont", "didnt", "cant", "wont", "isnt", "arent",
  "thats", "youre", "ive", "im", "weve", "theyre", "heres", "lets", "read", "see", "look",
  "went", "came", "come", "keep", "kept", "put", "try", "tried", "feel", "felt", "good", "better",
  "best", "great", "little", "big", "long", "short", "every", "without", "because", "while",
]);

const TOPIC_CLUSTERS: { match: string[]; tags: string[] }[] = [
  { match: ["ai", "llm", "gpt", "claude", "agent", "agents", "automation", "automate", "prompt", "machine", "model"], tags: ["#AI", "#Automation", "#FutureOfWork"] },
  { match: ["data", "analytics", "dashboard", "sql", "spreadsheet", "spreadsheets", "reporting", "metrics", "kpi", "bi"], tags: ["#DataAnalytics", "#BusinessIntelligence", "#Data"] },
  { match: ["design", "designer", "ux", "ui", "figma", "typography", "branding", "visual", "carousel"], tags: ["#Design", "#UXDesign", "#ProductDesign"] },
  { match: ["product", "roadmap", "feature", "users", "customer", "customers", "saas", "mvp"], tags: ["#ProductManagement", "#SaaS", "#Product"] },
  { match: ["code", "coding", "developer", "engineering", "engineer", "software", "frontend", "backend", "api", "nextjs", "react", "typescript", "deploy", "ship", "shipped"], tags: ["#SoftwareEngineering", "#WebDevelopment", "#Tech"] },
  { match: ["meeting", "meetings", "team", "teams", "manager", "managing", "leadership", "culture", "feedback", "update", "updates", "async", "remote"], tags: ["#Leadership", "#Teamwork", "#Management"] },
  { match: ["hiring", "hire", "recruiter", "recruiting", "resume", "cv", "interview", "job", "jobs", "career", "salary", "candidate", "candidates"], tags: ["#Hiring", "#CareerGrowth", "#Jobs"] },
  { match: ["linkedin", "post", "posts", "hook", "hooks", "content", "writing", "writer", "copywriting", "audience", "creator", "creators", "story", "headline"], tags: ["#LinkedIn", "#ContentCreation", "#Writing"] },
  { match: ["marketing", "growth", "seo", "brand", "conversion", "funnel", "clients", "leads", "sales", "b2b"], tags: ["#Marketing", "#B2B", "#Growth"] },
  { match: ["startup", "startups", "founder", "founders", "bootstrap", "business", "revenue", "pricing", "launch"], tags: ["#Startups", "#Entrepreneurship", "#Business"] },
  { match: ["habit", "habits", "focus", "productivity", "workflow", "workflows", "routine", "minutes", "hours", "checklist"], tags: ["#Productivity", "#Workflows", "#Focus"] },
];

function toPascalTag(words: string[]): string {
  const joined = words
    .map((w) => {
      if (w.length <= 3 && /^(ai|ui|ux|bi|qa|hr|pr|b2b|seo|sql|api|cv|kpi|mvp|saas)$/i.test(w)) {
        return w.toUpperCase();
      }
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    })
    .join("");
  return `#${joined.replace(/[^a-zA-Z0-9]/g, "")}`;
}

function uniquePush(list: string[], seen: Set<string>, tag: string) {
  const clean = tag.trim();
  if (clean.length < 3) return;
  const key = clean.toLowerCase();
  if (seen.has(key)) return;
  seen.add(key);
  list.push(clean);
}

/** Extracts keywords locally from a LinkedIn post and builds grouped hashtags with zero API key. */
export function generateHashtags(raw: string): HashtagGroups {
  const cleaned = plainText(raw.replace(/[\u2800\u200B\u200C\u200D\uFEFF]/g, ""))
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/@[\w.]+/g, " ")
    .replace(/#[\p{L}\d_]+/gu, " ")
    .replace(/[’']/g, "");

  const lines = cleaned.split("\n").map((l) => l.trim()).filter(Boolean);
  const firstLineTokens = new Set(
    (lines[0] ?? "")
      .toLowerCase()
      .match(/[a-z][a-z0-9]{1,}/g) ?? [],
  );

  const tokens = (cleaned.toLowerCase().match(/[a-z][a-z0-9]{1,}/g) ?? []).filter(
    (t) => !STOPWORDS.has(t) && t.length >= 2,
  );

const FALLBACK_TAGS = [
  "#LinkedIn",
  "#ContentCreation",
  "#CareerGrowth",
  "#Productivity",
  "#PersonalBranding",
  "#Leadership",
  "#WorkBetter",
  "#WritingTips",
  "#ProfessionalGrowth",
  "#FutureOfWork",
  "#Networking",
  "#Business",
  "#Learning",
  "#Mindset",
  "#BuildInPublic",
  "#DigitalMarketing",
  "#Strategy",
  "#Growth",
  "#DailyLessons",
  "#CreatorEconomy",
];

  if (tokens.length === 0) {
    return {
      all: FALLBACK_TAGS.slice(0, 20),
      broad: ["#LinkedIn", "#Productivity", "#CareerGrowth"],
      niche: ["#ContentCreation", "#WritingTips", "#PersonalBranding"],
      specific: ["#DailyLessons", "#WorkBetter", "#BuildInPublic"],
      recommended: ["#LinkedIn", "#Productivity", "#ContentCreation"],
      keywords: [],
    };
  }

  // Score single keywords (boost words appearing in the hook line)
  const wordScores = new Map<string, number>();
  for (const t of tokens) {
    const base = firstLineTokens.has(t) ? 1.8 : 1;
    wordScores.set(t, (wordScores.get(t) ?? 0) + base);
  }

  // Score meaningful 2-word phrases adjacent inside the same sentence
  const bigramScores = new Map<string, number>();
  const sentences = cleaned.split(/[.!?\n,;:|]+/);
  for (const sentence of sentences) {
    const sTokens = sentence
      .toLowerCase()
      .match(/[a-z][a-z0-9]{1,}/g) ?? [];
    for (let i = 0; i < sTokens.length - 1; i++) {
      const a = sTokens[i];
      const b = sTokens[i + 1];
      if (STOPWORDS.has(a) || STOPWORDS.has(b) || a === b) continue;
      if (a.length < 3 && !/^(ai|ui|ux|bi|hr|pr)$/.test(a)) continue;
      if (b.length < 3 && !/^(ai|ui|ux|bi|hr|pr)$/.test(b)) continue;
      const key = `${a} ${b}`;
      bigramScores.set(key, (bigramScores.get(key) ?? 0) + 1);
    }
  }

  const rankedWords = Array.from(wordScores.entries())
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .map(([w]) => w);

  const rankedBigrams = Array.from(bigramScores.entries())
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .map(([p]) => p);

  const tokenSet = new Set(tokens);
  const seen = new Set<string>();
  const broad: string[] = [];
  const niche: string[] = [];
  const specific: string[] = [];

  // Broad tags from matched domain clusters
  const clusterHits = TOPIC_CLUSTERS.map((cluster) => ({
    tags: cluster.tags,
    score: cluster.match.reduce((sum, kw) => sum + (tokenSet.has(kw) ? (wordScores.get(kw) ?? 1) : 0), 0),
  }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score);

  for (const hit of clusterHits) {
    for (const tag of hit.tags) {
      if (broad.length < 3) uniquePush(broad, seen, tag);
    }
  }
  for (const fallback of ["#LinkedIn", "#Productivity", "#Business", "#CareerGrowth"]) {
    if (broad.length < 3) uniquePush(broad, seen, fallback);
  }

  // Niche tags from top keywords
  for (const w of rankedWords) {
    if (niche.length >= 3) break;
    uniquePush(niche, seen, toPascalTag([w]));
  }
  for (const hit of clusterHits) {
    for (const tag of hit.tags) {
      if (niche.length < 3) uniquePush(niche, seen, tag);
    }
  }

  // Specific tags from top 2-word phrases, falling back to combined top keywords
  for (const phrase of rankedBigrams) {
    if (specific.length >= 3) break;
    uniquePush(specific, seen, toPascalTag(phrase.split(" ")));
  }
  if (specific.length < 3 && rankedWords.length >= 2) {
    for (let i = 0; i < rankedWords.length - 1 && specific.length < 3; i++) {
      uniquePush(specific, seen, toPascalTag([rankedWords[i], rankedWords[i + 1]]));
    }
  }
  for (const w of rankedWords) {
    if (specific.length >= 3) break;
    uniquePush(specific, seen, toPascalTag([w]));
  }

  // Recommended tidy 4-tag mix (LinkedIn sweet spot: 3 to 5 hashtags)
  const recommended: string[] = [];
  const recSeen = new Set<string>();
  for (const tag of [broad[0], niche[0], niche[1], specific[0]]) {
    if (tag) uniquePush(recommended, recSeen, tag);
  }

  // Build one unified list of 20 unique relevant hashtags
  const all: string[] = [];
  const allSeen = new Set<string>();
  for (const tag of [...recommended, ...broad, ...niche, ...specific]) {
    if (all.length < 20) uniquePush(all, allSeen, tag);
  }
  for (const w of rankedWords) {
    if (all.length >= 20) break;
    uniquePush(all, allSeen, toPascalTag([w]));
  }
  for (const phrase of rankedBigrams) {
    if (all.length >= 20) break;
    uniquePush(all, allSeen, toPascalTag(phrase.split(" ")));
  }
  for (const hit of clusterHits) {
    for (const tag of hit.tags) {
      if (all.length < 20) uniquePush(all, allSeen, tag);
    }
  }
  for (let i = 0; i < rankedWords.length - 1 && all.length < 20; i++) {
    uniquePush(all, allSeen, toPascalTag([rankedWords[i], rankedWords[i + 1]]));
  }
  for (const fallback of FALLBACK_TAGS) {
    if (all.length >= 20) break;
    uniquePush(all, allSeen, fallback);
  }

  return {
    all,
    broad,
    niche,
    specific,
    recommended,
    keywords: rankedWords.slice(0, 8),
  };
}

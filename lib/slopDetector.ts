import { countStyled, plainText } from "./unicode.ts";

export interface SlopFinding {
  id: string;
  label: string;
  count: number;
  points: number;
  matches: string[];
  advice: string;
}

export interface SlopReport {
  slopScore: number;
  humanScore: number;
  verdict: string;
  summary: string;
  findings: SlopFinding[];
  sentenceCount: number;
  avgSentenceWords: number;
  rhythmSpread: number;
}

const SLOP_WORDS = [
  "delve",
  "tapestry",
  "testament",
  "elevate",
  "unleash",
  "unlock",
  "game-changer",
  "game changer",
  "transformative",
  "streamline",
  "synergy",
  "seamless",
  "pivotal",
  "paramount",
  "realm",
  "embark",
  "foster",
  "underscore",
  "ever-evolving",
  "fast-paced",
  "cutting-edge",
  "groundbreaking",
  "holistic",
  "empower",
  "supercharge",
  "revolutionize",
  "beacon",
  "multifaceted",
  "utilize",
  "robust",
  "leverage",
  "paradigm",
];

const SLOP_PHRASES = [
  "in today's world",
  "in a world where",
  "imagine a world",
  "let's dive in",
  "dive deep",
  "deep dive",
  "here's the thing",
  "let that sink in",
  "read that again",
  "this changed everything",
  "at the end of the day",
  "needless to say",
  "that being said",
  "moving forward",
  "double down",
  "move the needle",
  "no fluff",
  "level up",
  "most people don't realize",
  "the secret?",
  "plot twist:",
  "agree?",
  "thoughts?",
];

const HYPE_EMOJIS = ["🚀", "🔥", "✨", "💡", "🧵", "👇", "💯", "🌟", "🎯"];

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findTerms(text: string, terms: string[]): string[] {
  const found: string[] = [];
  for (const term of terms) {
    const pattern = new RegExp(`(?<![a-z])${escapeRegex(term)}(?![a-z])`, "gi");
    const hits = text.match(pattern);
    if (hits && hits.length > 0) {
      found.push(hits.length > 1 ? `${term} (×${hits.length})` : term);
    }
  }
  return found;
}

/** Counts exact occurrences across an array of terms. */
function countTerms(text: string, terms: string[]): number {
  let total = 0;
  for (const term of terms) {
    const pattern = new RegExp(`(?<![a-z])${escapeRegex(term)}(?![a-z])`, "gi");
    total += (text.match(pattern) ?? []).length;
  }
  return total;
}

/** Scores a LinkedIn draft for common AI writing fingerprints (0 = human, 100 = heavy AI slop). */
export function analyzeSlop(raw: string): SlopReport {
  const clean = plainText(raw.replace(/[\u2800\u200B\u200C\u200D\uFEFF]/g, "")).trim();
  if (!clean) {
    return {
      slopScore: 0,
      humanScore: 100,
      verdict: "Paste a draft to scan",
      summary: "Drop any LinkedIn post on the left to check for dashes, clichés, hype phrases, and flat rhythm.",
      findings: [],
      sentenceCount: 0,
      avgSentenceWords: 0,
      rhythmSpread: 0,
    };
  }

  const findings: SlopFinding[] = [];

  // 1. Em dashes, en dashes, double dashes
  const emHits = (raw.match(/[\u2014\u2013]|--/g) ?? []).length;
  if (emHits > 0) {
    findings.push({
      id: "dashes",
      label: "Em / en / double dashes",
      count: emHits,
      points: Math.min(28, emHits * 8),
      matches: [emHits === 1 ? "1 dash found" : `${emHits} dashes found`],
      advice: "Swap em dashes for periods, commas, or colons so sentences breathe like normal speech.",
    });
  }

  // 2. Classic AI buzzwords
  const wordMatches = findTerms(clean, SLOP_WORDS);
  const wordCount = countTerms(clean, SLOP_WORDS);
  if (wordCount > 0) {
    findings.push({
      id: "words",
      label: "AI buzzwords & clichés",
      count: wordCount,
      points: Math.min(34, wordCount * 7),
      matches: wordMatches.slice(0, 10),
      advice: "Replace inflated verbs and nouns with plain words you would actually say out loud.",
    });
  }

  // 3. Canned phrases & fake hooks
  const phraseMatches = findTerms(clean, SLOP_PHRASES);
  const phraseCount = countTerms(clean, SLOP_PHRASES);
  if (phraseCount > 0) {
    findings.push({
      id: "phrases",
      label: "Template phrases & hype hooks",
      count: phraseCount,
      points: Math.min(26, phraseCount * 8),
      matches: phraseMatches.slice(0, 8),
      advice: "Cut throat-clearing openers and generic endings. Start with the actual point or result.",
    });
  }

  // 4. Contrast formula ("not just X, it's Y" / "isn't about X, it's about Y")
  const contrastHits = (
    clean.match(/\b(?:it['’]s not (?:just |only )?about .+?it['’]s about|not just .+?,?\s+but (?:also )?|isn['’]t .+?[.,]\s*it['’]s)\b/gi) ?? []
  ).length;
  if (contrastHits > 0) {
    findings.push({
      id: "contrast",
      label: "“Not X, it’s Y” formula",
      count: contrastHits,
      points: Math.min(18, contrastHits * 9),
      matches: [contrastHits === 1 ? "1 pattern" : `${contrastHits} patterns`],
      advice: "One contrast line works occasionally, but repeating it feels instantly machine-written.",
    });
  }

  // 5. Hype emoji clutter
  const emojiHits: string[] = [];
  let emojiTotal = 0;
  for (const e of HYPE_EMOJIS) {
    const hits = raw.split(e).length - 1;
    if (hits > 0) {
      emojiTotal += hits;
      emojiHits.push(hits > 1 ? `${e}×${hits}` : e);
    }
  }
  if (emojiTotal >= 3) {
    findings.push({
      id: "emojis",
      label: "Hype emoji clutter",
      count: emojiTotal,
      points: Math.min(16, (emojiTotal - 2) * 4),
      matches: emojiHits,
      advice: "Keep emojis sparse (0 to 2 per post) so the words carry the weight.",
    });
  }

  // 6. Hashtags & over-styling
  const tagCount = (clean.match(/#[\p{L}\d_]+/gu) ?? []).length;
  const letterCount = (clean.match(/[a-z\d]/gi) ?? []).length || 1;
  const styledRatio = countStyled(raw) / letterCount;
  if (tagCount >= 6 || styledRatio >= 0.3) {
    const details: string[] = [];
    if (tagCount >= 6) details.push(`${tagCount} hashtags`);
    if (styledRatio >= 0.3) details.push(`${Math.round(styledRatio * 100)}% styled Unicode`);
    findings.push({
      id: "formatting",
      label: "Over-formatted post signals",
      count: details.length,
      points: (tagCount >= 6 ? 8 : 0) + (styledRatio >= 0.3 ? 10 : 0),
      matches: details,
      advice: "Stick to 3 to 5 focused hashtags and style only a short hook line.",
    });
  }

  // 7. Flat sentence rhythm (low variance across 4+ sentences)
  const sentences = clean
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter((s) => (s.match(/\S+/g)?.length ?? 0) >= 3);
  const lengths = sentences.map((s) => s.match(/\S+/g)?.length ?? 0);
  const avg = lengths.length ? lengths.reduce((a, b) => a + b, 0) / lengths.length : 0;
  const variance =
    lengths.length > 1
      ? lengths.reduce((sum, len) => sum + Math.pow(len - avg, 2), 0) / lengths.length
      : 0;
  const spread = Math.sqrt(variance);

  if (sentences.length >= 4 && spread < 2.2) {
    findings.push({
      id: "rhythm",
      label: "Flat, uniform sentence length",
      count: sentences.length,
      points: 10,
      matches: [`Avg ${avg.toFixed(1)} words (±${spread.toFixed(1)})`],
      advice: "Mix short 3 to 5 word lines with longer concrete explanations to sound natural.",
    });
  }

  const slopScore = Math.min(100, findings.reduce((sum, item) => sum + item.points, 0));
  const humanScore = 100 - slopScore;

  const verdict =
    slopScore <= 15
      ? "Sounds genuinely human"
      : slopScore <= 38
        ? "Light AI polish"
        : slopScore <= 68
          ? "Noticeable AI smell"
          : "Heavy AI slop";

  const summary =
    slopScore <= 15
      ? "Clean, direct voice. Double-check your specific details and you are ready to post."
      : slopScore <= 38
        ? "Mostly natural with a few telltale words or dashes worth trimming."
        : slopScore <= 68
          ? "Several classic AI patterns popped up. Trim the flagged lines and add one real detail only you know."
          : "This reads heavily templated. Hit Quick clean first, then rewrite the opener and lesson in plain words.";

  return {
    slopScore,
    humanScore,
    verdict,
    summary,
    findings,
    sentenceCount: sentences.length,
    avgSentenceWords: Number(avg.toFixed(1)),
    rhythmSpread: Number(spread.toFixed(1)),
  };
}

/** Light deterministic cleanup: strips invisible watermarks, swaps em/en dashes, and tidies spacing. */
export function quickHumanize(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2800\u200B\u200C\u200D\uFEFF]/g, "")
    .replace(/\u00A0/g, " ")
    .replace(/\s*[\u2014\u2013]\s*/g, ", ")
    .replace(/\s*--\s*/g, ", ")
    .replace(/,\s*,+/g, ",")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

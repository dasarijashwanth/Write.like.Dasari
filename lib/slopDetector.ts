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
          : "This reads heavily templated. Hit Humanize draft first, then add one real detail only you know.";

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

export interface HumanizeResult {
  text: string;
  changes: string[];
  beforeScore: number;
  afterScore: number;
}

function matchCase(source: string, replacement: string): string {
  if (!replacement) return replacement;
  if (source === source.toUpperCase() && source !== source.toLowerCase()) {
    return replacement.toUpperCase();
  }
  if (source[0] === source[0].toUpperCase() && source[0] !== source[0].toLowerCase()) {
    return replacement.charAt(0).toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

const PHRASE_REWRITES: [RegExp, string][] = [
  [/\bin today['’]s (?:fast[- ]paced |ever[- ]evolving )?world,?[ \t]*/gi, ""],
  [/\bin a world where[ \t]+/gi, "when "],
  [/\bimagine a world where[ \t]+/gi, "picture when "],
  [/\blet['’]s dive (?:right )?in(?:\s+to|to)?[ \t]+/gi, "let's look at "],
  [/\blet['’]s dive in[,.!:\t ]*/gi, ""],
  [/\ba deep dive into[ \t]+/gi, "a closer look at "],
  [/\bdeep dive\b/gi, "closer look"],
  [/\bdive deep into[ \t]+/gi, "look closely at "],
  [/\bdive deep\b/gi, "look closely"],
  [/\bhere['’]s the thing[:.,]?[ \t]*/gi, ""],
  [/\blet that sink in[.!]*[ \t]*/gi, ""],
  [/\bread that again[.!]*[ \t]*/gi, ""],
  [/\bthis changed everything\b/gi, "that made a real difference"],
  [/\bat the end of the day,?[ \t]*/gi, ""],
  [/\bneedless to say,?[ \t]*/gi, ""],
  [/\bthat being said,?[ \t]*/gi, "still, "],
  [/\bmoving forward means\b/gi, "going ahead, that means"],
  [/\bmoving forward,?[ \t]*/gi, "next, "],
  [/\bdouble down on\b/gi, "focus on"],
  [/\bmove the needle\b/gi, "make a difference"],
  [/\bno fluff\b/gi, "plain facts"],
  [/\blevel up\b/gi, "improve"],
  [/\bmost people don['’]t realize (?:how |that )?/gi, "many teams miss how "],
  [/\bthe secret\?[ \t]*/gi, ""],
  [/\bplot twist[:!]?[ \t]*/gi, ""],
  [/(?:^|[ \t]+)agree\?[ \t]*/gim, ""],
  [/(?:^|[ \t]+)thoughts\?[ \t]*/gim, ""],
];

const WORD_REWRITES: [RegExp, string][] = [
  [/\bdelv(?:e|es|ed|ing) into\b/gi, "look at"],
  [/\bdelv(?:e|es|ed|ing)\b/gi, "dig"],
  [/\btapestr(?:y|ies)\b/gi, "mix"],
  [/\btestament\b/gi, "proof"],
  [/\belevat(?:e|es|ed|ing)\b/gi, "improve"],
  [/\bunleash(?:es|ed|ing)?\b/gi, "bring out"],
  [/\bunlocking\b/gi, "finding"],
  [/\bunlock(?:s|ed)?\b/gi, "open up"],
  [/\bgame[- ]changers?\b/gi, "big help"],
  [/\btransformative\b/gi, "useful"],
  [/\bstreamlin(?:e|es|ed|ing)\b/gi, "simplify"],
  [/\bsynerg(?:y|ies)\b/gi, "teamwork"],
  [/\bseamless(?:ly)?\b/gi, "smooth"],
  [/\bpivotal\b/gi, "key"],
  [/\bparamount\b/gi, "important"],
  [/\brealm\b/gi, "area"],
  [/\bembark(?:s|ed|ing)?\b/gi, "start"],
  [/\bfoster(?:s|ed|ing)?\b/gi, "build"],
  [/\bunderscor(?:e|es|ed|ing)\b/gi, "show"],
  [/\bever[- ]evolving\b/gi, "changing"],
  [/\bfast[- ]paced\b/gi, "busy"],
  [/\bcutting[- ]edge\b/gi, "modern"],
  [/\bgroundbreaking\b/gi, "new"],
  [/\bholistic\b/gi, "full"],
  [/\bempower(?:s|ed|ing)?\b/gi, "help"],
  [/\bsupercharg(?:e|es|ed|ing)\b/gi, "speed up"],
  [/\brevolutioniz(?:e|es|ed|ing)\b/gi, "change"],
  [/\bbeacon\b/gi, "guide"],
  [/\bmultifaceted\b/gi, "layered"],
  [/\butiliz(?:e|es|ed|ing)\b/gi, "use"],
  [/\brobust\b/gi, "solid"],
  [/\bleverag(?:e|es|ed|ing)\b/gi, "use"],
  [/\bparadigms?\b/gi, "approach"],
];

/**
 * Full local, rule-based humanizer that rewrites flagged AI slop patterns
 * (dashes, buzzwords, template hooks, contrast formulas, hype emojis, excess tags/styles)
 * so the draft reads plainly and scores much lower with zero API key needed.
 */
export function humanizeDraft(raw: string): HumanizeResult {
  const before = analyzeSlop(raw);
  if (!raw.trim()) {
    return { text: "", changes: [], beforeScore: 0, afterScore: 0 };
  }

  let text = raw
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2800\u200B\u200C\u200D\uFEFF]/g, "")
    .replace(/\u00A0/g, " ");
  const changes: string[] = [];

  // 1. Plain Unicode if heavily over-styled
  const letterCount = (plainText(text).match(/[a-z\d]/gi) ?? []).length || 1;
  if (countStyled(text) / letterCount >= 0.3) {
    text = plainText(text);
    changes.push("Normalized heavy styled Unicode");
  }

  // 2. Replace em, en, and double dashes with clean punctuation
  const dashHits = (text.match(/[\u2014\u2013]|--/g) ?? []).length;
  if (dashHits > 0) {
    text = text.replace(/\s*(?:[\u2014\u2013]|--)\s*/g, ", ");
    changes.push(`Removed ${dashHits} ${dashHits === 1 ? "dash" : "dashes"}`);
  }

  // 3. Break "not just X, it's Y" contrast clichés
  let contrastFixes = 0;
  text = text.replace(
    /\bit['’]s not (?:just |only )?about ([^.,;\n]+?),\s*it['’]s about ([^.,;\n]+)/gi,
    (_m, a: string, b: string) => {
      contrastFixes += 1;
      return `it's about ${b.trim()} rather than ${a.trim()}`;
    },
  );
  text = text.replace(
    /\bnot just ([^.,;\n]+?),?\s+but (?:also )?([^.,;\n]+)/gi,
    (_m, a: string, b: string) => {
      contrastFixes += 1;
      return `both ${a.trim()} and ${b.trim()}`;
    },
  );
  text = text.replace(
    /\bisn['’]t ([^.,;\n]+?)[.,]\s*it['’]s ([^.,;\n]+)/gi,
    (_m, a: string, b: string) => {
      contrastFixes += 1;
      return `is ${b.trim()}, over ${a.trim()}`;
    },
  );
  if (contrastFixes > 0) {
    changes.push(`Softened ${contrastFixes} contrast ${contrastFixes === 1 ? "formula" : "formulas"}`);
  }

  // 4. Cut template phrases and fake hooks
  let phraseFixes = 0;
  for (const [pattern, replacement] of PHRASE_REWRITES) {
    text = text.replace(pattern, (match) => {
      phraseFixes += 1;
      if (!replacement) return "";
      const lead = match.match(/^\s*/)?.[0] ?? "";
      return lead + matchCase(match.trimStart(), replacement);
    });
  }
  if (phraseFixes > 0) {
    changes.push(`Trimmed ${phraseFixes} canned ${phraseFixes === 1 ? "phrase" : "phrases"}`);
  }

  // 5. Swap AI buzzwords for plain human equivalents
  let wordFixes = 0;
  for (const [pattern, replacement] of WORD_REWRITES) {
    text = text.replace(pattern, (match) => {
      wordFixes += 1;
      return matchCase(match, replacement);
    });
  }
  if (wordFixes > 0) {
    changes.push(`Simplified ${wordFixes} AI ${wordFixes === 1 ? "buzzword" : "buzzwords"}`);
  }

  // 6. Remove hype emoji clutter when there are 3 or more
  let emojiTotal = 0;
  for (const emoji of HYPE_EMOJIS) {
    emojiTotal += text.split(emoji).length - 1;
  }
  if (emojiTotal >= 3) {
    for (const emoji of HYPE_EMOJIS) {
      text = text.split(emoji).join("");
    }
    changes.push(`Cleared ${emojiTotal} hype emojis`);
  }

  // 7. Trim excessive hashtags to the first 5
  const tags = text.match(/#[\p{L}\d_]+/gu) ?? [];
  if (tags.length >= 6) {
    let seen = 0;
    const keepSet = new Set<string>();
    text = text.replace(/#[\p{L}\d_]+/gu, (tag) => {
      const lower = tag.toLowerCase();
      if (keepSet.has(lower)) return "";
      seen += 1;
      if (seen <= 5) {
        keepSet.add(lower);
        return tag;
      }
      return "";
    });
    changes.push(`Trimmed hashtags from ${tags.length} to 5`);
  }

  // 8. Tidy punctuation, capitalization, and blank lines while keeping paragraph breaks
  text = text
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+([.,!?;:])/g, "$1")
    .replace(/,\s*([.!?])/g, "$1")
    .replace(/,\s*,+/g, ",")
    .replace(/\.{2,}/g, ".")
    .replace(/^[,. \t]+$/gm, "")
    .replace(/^[,.\t ]+/gm, "")
    .replace(/[ \t]+$/gm, "")
    .replace(/[,;:]+(?=\n|$)/g, ".")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  // Capitalize start of each line and sentence after stripping opener fillers
  text = text.replace(/(^|\n|[.!?]\s+)([a-z])/g, (_m, prefix: string, ch: string) => prefix + ch.toUpperCase());

  const after = analyzeSlop(text);
  return {
    text,
    changes,
    beforeScore: before.slopScore,
    afterScore: after.slopScore,
  };
}

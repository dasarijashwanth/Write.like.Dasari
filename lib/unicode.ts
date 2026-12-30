/** LinkedIn posts have no rich text, so styles are made of lookalike Unicode letters. */
export type LetterStyle =
  | "bold" | "italic" | "boldItalic" | "serif" | "script" | "outline" | "mono" | "wide";

/** Code points where each style's A, a and (when it has digits) 0 begin. */
const STARTS: Record<LetterStyle, [number, number, number?]> = {
  bold: [0x1d5d4, 0x1d5ee, 0x1d7ec],
  italic: [0x1d608, 0x1d622],
  boldItalic: [0x1d63c, 0x1d656, 0x1d7ec],
  serif: [0x1d400, 0x1d41a, 0x1d7ce],
  script: [0x1d4d0, 0x1d4ea],
  outline: [0x1d538, 0x1d552, 0x1d7d8],
  mono: [0x1d670, 0x1d68a, 0x1d7f6],
  wide: [0xff21, 0xff41, 0xff10],
};

/** Outline capitals that live outside the main Unicode block. */
const OUTLINE_EXCEPTIONS: Record<string, string> = {
  C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ",
};

const toStyled = new Map<LetterStyle, Map<string, string>>();
const toPlain = new Map<string, string>();

for (const style of Object.keys(STARTS) as LetterStyle[]) {
  const map = new Map<string, string>();
  const [upper, lower, digit] = STARTS[style];
  const groups: [number, number, number | undefined][] = [
    [65, 26, upper],
    [97, 26, lower],
    [48, 10, digit],
  ];
  for (const [ascii, count, start] of groups) {
    if (start === undefined) continue;
    for (let i = 0; i < count; i++) {
      const plain = String.fromCharCode(ascii + i);
      const styled =
        (style === "outline" && OUTLINE_EXCEPTIONS[plain]) || String.fromCodePoint(start + i);
      map.set(plain, styled);
      toPlain.set(styled, plain);
    }
  }
  toStyled.set(style, map);
}

export const UNDERLINE = "\u0332";
export const STRIKE = "\u0336";

/** Remove every style, underline and strikethrough. */
export function plainText(text: string): string {
  return Array.from(text, (c) => toPlain.get(c) ?? c).join("").replace(/[\u0332\u0336]/g, "");
}

/** Apply a style, or remove it when the text already has it. */
export function toggleStyle(text: string, style: LetterStyle): string {
  const map = toStyled.get(style)!;
  const styled = Array.from(plainText(text), (c) => map.get(c) ?? c).join("");
  return styled === text ? plainText(text) : styled;
}

/** Add or remove a combining mark such as an underline. */
export function toggleMark(text: string, mark: string): string {
  if (text.includes(mark)) return text.split(mark).join("");
  return Array.from(text, (c) => (c === "\n" ? c : c + mark)).join("");
}

const LIST_PREFIX = /^(•|→|✓|\d+\.) /;

/** Turn lines into a list, or back into plain lines. */
export function toggleList(text: string, prefix: (n: number) => string): string {
  let n = 0;
  const lines = text.split("\n");
  const listed = lines
    .map((line) => (line.trim() ? prefix(++n) + line.replace(LIST_PREFIX, "") : line))
    .join("\n");
  return listed === text ? lines.map((line) => line.replace(LIST_PREFIX, "")).join("\n") : listed;
}

export function countStyled(text: string): number {
  return Array.from(text).filter((c) => toPlain.has(c)).length;
}

/** Invisible character LinkedIn respects so blank lines aren't collapsed on paste. */
export const LINKEDIN_SPACER = "\u2800";

/** Normalizes line breaks and puts an invisible spacer on blank lines so LinkedIn keeps spacing. */
export function formatForLinkedIn(text: string): string {
  const normalized = text.replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n");
  const first = lines.findIndex((line) => line.trim().length > 0);
  if (first === -1) return "";
  let last = lines.length - 1;
  while (last > first && lines[last].trim().length === 0) last--;

  return lines
    .slice(first, last + 1)
    .map((line) => (line.trim().length === 0 ? LINKEDIN_SPACER : line.trimEnd()))
    .join("\n");
}

export interface TextStats {
  /** Exact UTF-16 code unit count (matches LinkedIn's post character limit). */
  linkedInChars: number;
  /** Visible characters ignoring invisible spacers and surrogate-pair doubling. */
  visibleChars: number;
  /** Extra count caused by bold/italic/etc. Unicode surrogate pairs. */
  styledExtra: number;
  /** Number of invisible blank-line spacers included for LinkedIn paste fidelity. */
  spacers: number;
  words: number;
  readSeconds: number;
}

/** Shared counter used by both Post Studio and Character Counter so numbers always match. */
export function getTextStats(text: string): TextStats {
  const normalized = text.replace(/\r\n?/g, "\n");
  const withoutSpacers = normalized.replace(/[\u2800\u200B]/g, "");
  const visibleChars = Array.from(withoutSpacers).length;
  const linkedInChars = normalized.length;
  const spacers = normalized.length - withoutSpacers.length;
  const styledExtra = Math.max(0, withoutSpacers.length - visibleChars);
  const words = plainText(withoutSpacers).match(/\S+/g)?.length ?? 0;
  return {
    linkedInChars,
    visibleChars,
    styledExtra,
    spacers,
    words,
    readSeconds: Math.max(1, Math.round(words / 3.6)),
  };
}

/** Cleans text pasted from Google Docs, Notion, or AI tools without losing real paragraphs. */
export function cleanPastedText(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2800\u200B\u200C\u200D\uFEFF]/g, "")
    .replace(/\u00A0/g, " ")
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, "").replace(/[ \t]{2,}/g, " "))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

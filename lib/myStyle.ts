import { plainText, toggleStyle } from "@/lib/unicode";
import type { LetterStyle } from "@/lib/unicode";

export const MY_STYLE_KEY = "wld-my-style";

export type HookStyle = "none" | Extract<LetterStyle, "bold" | "italic" | "boldItalic" | "serif">;

export interface MyStyle {
  enabled: boolean;
  hookStyle: HookStyle;
  bullet: "" | "→ " | "• " | "✓ ";
  signature: string;
  hashtags: string;
  voiceNote: string;
}

export const DEFAULT_MY_STYLE: MyStyle = {
  enabled: false,
  hookStyle: "bold",
  bullet: "→ ",
  signature: "",
  hashtags: "",
  voiceNote: "Short lines, plain words, direct and practical tone.",
};

/** Applies the user's saved signature format without duplicating existing sign-off or tags. */
export function applyMyStyle(raw: string, style: MyStyle, includeExtras = true): string {
  if (!style.enabled) return raw;
  const trimmed = raw.trim();
  if (!trimmed) return raw;

  const lines = trimmed.split("\n");

  // Format first non-empty line with preferred hook style
  if (style.hookStyle !== "none") {
    const idx = lines.findIndex((line) => line.trim().length > 0);
    if (idx >= 0) {
      const cleanLine = plainText(lines[idx]);
      lines[idx] = toggleStyle(cleanLine, style.hookStyle);
    }
  }

  // Normalize list prefixes to preferred bullet symbol
  if (style.bullet) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^(•|→|✓|-) /.test(line.trimStart())) {
        const leading = line.match(/^\s*/)?.[0] ?? "";
        lines[i] = leading + style.bullet + line.trimStart().replace(/^(•|→|✓|-) /, "");
      }
    }
  }

  let out = lines.join("\n").trimEnd();

  if (includeExtras) {
    const sig = style.signature.trim();
    if (sig && !out.includes(sig)) {
      out = `${out}\n\n${sig}`;
    }

    const tags = style.hashtags.trim();
    if (tags) {
      const existing = new Set((plainText(out).match(/#[\p{L}\d_]+/gu) ?? []).map((t) => t.toLowerCase()));
      const toAdd = tags
        .split(/\s+/)
        .filter((t) => t.startsWith("#") && !existing.has(t.toLowerCase()));
      if (toAdd.length > 0) {
        out = `${out}\n\n${toAdd.join(" ")}`;
      }
    }
  }

  return out;
}

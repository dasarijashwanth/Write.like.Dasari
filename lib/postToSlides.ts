import { newId } from "./slides.ts";
import type { Slide, SlideKind } from "./slides.ts";
import { plainText } from "./unicode.ts";

export type SlideDensity = "auto" | "compact" | "detailed";

const BULLET_RE = /^(?:•|→|✓|✔|▪|▸|–|-|\*|\d+[.)])\s+/;

function isBulletLine(line: string): boolean {
  return BULLET_RE.test(line.trim());
}

function stripBullet(line: string): string {
  return line.trim().replace(BULLET_RE, "").trim();
}

function isTagOnlyLine(line: string): boolean {
  const words = line.trim().split(/\s+/).filter(Boolean);
  return words.length > 0 && words.every((w) => w.startsWith("#"));
}

function splitAtSentence(text: string, maxLead = 88): [string, string] | null {
  const m = text.match(/^(.{12,110}?[.!?])\s+(.+)$/);
  if (!m) return null;
  if (m[1].length <= maxLead) return [m[1].trim(), m[2].trim()];
  return null;
}

function makeSlide(title: string, body: string, kind: SlideKind): Slide {
  return { id: newId(), title: title.trim(), body: body.trim(), kind };
}

interface Block {
  type: "paragraph" | "list";
  text?: string;
  heading?: string;
  items?: string[];
}

function parseBlocks(raw: string): Block[] {
  const lines = plainText(raw.replace(/[\u2800\u200B\u200C\u200D\uFEFF]/g, ""))
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.trim());

  const blocks: Block[] = [];
  let paraBuffer: string[] = [];
  let bulletBuffer: string[] = [];
  let pendingHeading = "";

  const flushPara = () => {
    if (paraBuffer.length === 0) return;
    const joined = paraBuffer.join(" ").replace(/\s+/g, " ").trim();
    paraBuffer = [];
    if (joined && !isTagOnlyLine(joined)) {
      blocks.push({ type: "paragraph", text: joined });
    }
  };

  const flushBullets = () => {
    if (bulletBuffer.length === 0) return;
    blocks.push({
      type: "list",
      heading: pendingHeading || undefined,
      items: [...bulletBuffer],
    });
    bulletBuffer = [];
    pendingHeading = "";
  };

  for (const line of lines) {
    if (!line) {
      flushBullets();
      flushPara();
      continue;
    }
    if (isTagOnlyLine(line)) continue;

    if (isBulletLine(line)) {
      if (paraBuffer.length === 1 && paraBuffer[0].length <= 80 && paraBuffer[0].endsWith(":")) {
        pendingHeading = paraBuffer.pop()!.replace(/:$/, "").trim();
      } else if (
        bulletBuffer.length === 0 &&
        paraBuffer.length === 0 &&
        blocks.length > 0 &&
        blocks[blocks.length - 1].type === "paragraph" &&
        (blocks[blocks.length - 1].text?.length ?? 999) <= 80 &&
        blocks[blocks.length - 1].text?.endsWith(":")
      ) {
        pendingHeading = blocks.pop()!.text!.replace(/:$/, "").trim();
      } else {
        flushPara();
      }
      bulletBuffer.push(stripBullet(line));
    } else {
      flushBullets();
      // If a short line ends with ":" and looks like a section header, keep it separate
      if (line.endsWith(":") && line.length <= 72 && paraBuffer.length > 0) {
        flushPara();
      }
      paraBuffer.push(line);
    }
  }

  flushBullets();
  flushPara();
  return blocks;
}

/**
 * Splits a long paragraph cleanly on sentence boundaries so no slide cuts off mid-word
 * and no awkward "Point 1" fake headings are injected.
 */
function chunkSentences(text: string, maxChars: number): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    const next = current ? `${current} ${s}` : s;
    if (current && next.length > maxChars) {
      chunks.push(current);
      current = s;
    } else {
      current = next;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/**
 * Smart non-AI converter that adapts slide count to the actual length and structure
 * of the post (1 slide for a quick thought, 2 to 3 for short posts, 4 to 5 for medium,
 * up to 10 for long structured posts) with real visual slide kinds (cover, statement, list, content, cta).
 */
export function postToSlides(raw: string, density: SlideDensity = "auto"): Slide[] {
  const blocks = parseBlocks(raw);

  if (blocks.length === 0) {
    return [
      makeSlide(
        "Paste any post to build slides",
        "Your post automatically sizes into 1 to 10 designed slides with zero AI required.",
        "cover",
      ),
    ];
  }

  const totalChars = blocks.reduce((sum, b) => {
    if (b.type === "paragraph") return sum + (b.text?.length ?? 0);
    return sum + (b.heading?.length ?? 0) + (b.items ?? []).join(" ").length;
  }, 0);

  // Adaptive limit based on real post length + optional user preference
  let maxSlides =
    totalChars <= 160 ? 1
      : totalChars <= 340 ? 3
        : totalChars <= 680 ? 5
          : totalChars <= 1200 ? 7
            : 10;

  if (density === "compact") maxSlides = Math.max(1, Math.min(3, maxSlides));
  if (density === "detailed") maxSlides = Math.min(10, Math.max(maxSlides, 4));

  // Single-slide card for very short posts (no fake "Swipe through" filler)
  if (maxSlides === 1 && blocks.length === 1 && blocks[0].type === "paragraph") {
    const text = blocks[0].text ?? "";
    const split = splitAtSentence(text, 82);
    if (split) return [makeSlide(split[0], split[1], "cover")];
    return [makeSlide(text, "", "statement")];
  }

  const slides: Slide[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const isFirst = slides.length === 0;
    const isLastBlock = i === blocks.length - 1;

    if (block.type === "list") {
      const items = block.items ?? [];
      const perSlide = density === "compact" ? 5 : density === "detailed" ? 3 : 4;
      for (let start = 0; start < items.length; start += perSlide) {
        const group = items.slice(start, start + perSlide);
        const title = start === 0 ? (block.heading ?? (isFirst ? "Key points" : "How it works")) : `${block.heading ?? "More"} (cont.)`;
        slides.push(
          makeSlide(
            title,
            group.map((g) => `• ${g}`).join("\n"),
            "list",
          ),
        );
      }
      continue;
    }

    const text = block.text ?? "";

    // Compact merge: group short consecutive paragraphs when density is compact
    if (density === "compact" && !isFirst && !isLastBlock && text.length < 130 && slides.length > 0 && slides[slides.length - 1].kind !== "list") {
      const prev = slides[slides.length - 1];
      if ((prev.body + " " + text).length <= 240) {
        prev.body = prev.body ? `${prev.body}\n\n${text}` : text;
        continue;
      }
    }

    if (isFirst) {
      const split = splitAtSentence(text, 88);
      if (split) {
        slides.push(makeSlide(split[0], split[1], "cover"));
      } else {
        // Peek ahead: if next block is a very short paragraph and not a list, fold it as subtitle
        const next = blocks[i + 1];
        if (next && next.type === "paragraph" && (next.text?.length ?? 999) <= 95 && totalChars <= 340) {
          slides.push(makeSlide(text, next.text ?? "", "cover"));
          i += 1;
        } else {
          slides.push(makeSlide(text, "", "cover"));
        }
      }
      continue;
    }

    // Closing question becomes a crisp CTA slide
    if (isLastBlock && text.includes("?") && text.length <= 140) {
      slides.push(makeSlide(text, "", "cta"));
      continue;
    }

    // Very short standalone line becomes a punchy editorial statement card (no weird fake headline)
    if (text.length <= 115 && !text.includes("\n")) {
      slides.push(makeSlide(text, "", "statement"));
      continue;
    }

    // Normal paragraph: split naturally on sentence boundaries without invented "Point N" headers
    const chunks = chunkSentences(text, density === "detailed" ? 180 : 260);
    for (const chunk of chunks) {
      const split = splitAtSentence(chunk, 86);
      if (split && split[1].length >= 20) {
        slides.push(makeSlide(split[0], split[1], "content"));
      } else if (chunk.length <= 140) {
        slides.push(makeSlide(chunk, "", "statement"));
      } else {
        const words = chunk.split(" ");
        const titleWords = words.slice(0, Math.min(8, words.length)).join(" ");
        const bodyWords = words.slice(Math.min(8, words.length)).join(" ");
        slides.push(makeSlide(titleWords, bodyWords, "content"));
      }
    }
  }

  // Merge overflow smartly: never cram a closing CTA question into a bullet list;
  // fold a short early statement into the cover subtitle first!
  while (slides.length > maxSlides && slides.length > 1) {
    if (
      slides.length >= 3 &&
      slides[0].kind === "cover" &&
      !slides[0].body &&
      slides[1].kind === "statement" &&
      slides[1].title.length <= 120
    ) {
      slides[0].body = slides[1].title;
      slides.splice(1, 1);
      continue;
    }

    const last = slides.pop()!;
    const target = slides[slides.length - 1];
    if (target.kind === "list" && last.kind === "list") {
      target.body = `${target.body}\n${last.body}`.trim();
    } else if (target.kind === "cover" && !target.body) {
      target.body = last.body ? `${last.title} ${last.body}`.trim() : last.title;
    } else if (last.kind === "cta" && target.kind !== "list") {
      target.body = `${target.body}${target.body ? "\n\n" : ""}${last.title}`.trim();
    } else {
      const merged = last.body ? `${last.title} ${last.body}`.trim() : last.title;
      target.body = target.body ? `${target.body}\n\n${merged}` : merged;
      if (target.kind === "statement") target.kind = "content";
    }
  }

  // Guarantee first slide stays cover only when multi-slide, and single-slide stays crisp
  if (slides.length === 1 && slides[0].kind === "cover" && !slides[0].body) {
    slides[0].kind = "statement";
  } else if (slides.length > 1) {
    slides[0].kind = "cover";
  }

  return slides;
}

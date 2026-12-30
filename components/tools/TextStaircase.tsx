"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { ShareLinkButton } from "@/components/ShareLinkButton";
import { sendToStudio, useStored } from "@/lib/useStored";

type Pattern = "asc" | "desc" | "pyramid" | "valley" | "wave" | "original";
type ListMode = "none" | "num" | "arrow" | "bullet" | "check";

interface Preset {
  name: string;
  text: string;
  pattern: Pattern;
  pinFirst: boolean;
  pinLast: boolean;
  listMode: ListMode;
}

const PRESETS: Preset[] = [
  {
    name: "Repeated phrase",
    pattern: "asc",
    pinFirst: false,
    pinLast: true,
    listMode: "none",
    text: `Write clearly = think clearly
Write clearly = ship faster
Write clearly = earn trust quickly
Write clearly = run fewer status calls
Write clearly = help your whole team move
Write clearly = stand out without shouting
Lesson: clarity compounds every single week.`,
  },
  {
    name: "6-step system",
    pattern: "asc",
    pinFirst: true,
    pinLast: true,
    listMode: "num",
    text: `Simple writing habit in 6 steps:
Pick one idea
Write a rough hook
Cut half the adverbs
Add one concrete example
Test the mobile fold
Hit publish on schedule
Small habits beat rare bursts of inspiration.`,
  },
  {
    name: "Team lessons",
    pattern: "desc",
    pinFirst: true,
    pinLast: false,
    listMode: "bullet",
    text: `What shipping weekly taught our small team:
Feedback early beats polishing a draft in secret
Every extra sentence has to earn its place
People remember one crisp example longer than five tips
Clear deadlines remove endless tweaking
Short updates get read faster
Done teaches more than perfect`,
  },
  {
    name: "Customer questions",
    pattern: "pyramid",
    pinFirst: true,
    pinLast: true,
    listMode: "none",
    text: `Stuck for post ideas? Answer real questions people ask you:
“Where do I start?”
“How long does it take?”
“What mistake slows teams down?”
“How is this different from what we already do?”
“What result should we realistically expect?”
“Is it worth switching now?”
“Who is it not built for?”
Each question is a post waiting to be written.`,
  },
];

const PATTERNS: [Pattern, string][] = [
  ["asc", "Ascending"],
  ["desc", "Descending"],
  ["pyramid", "Pyramid"],
  ["valley", "Reverse pyramid"],
  ["wave", "Wave"],
  ["original", "As typed"],
];

const LIST_MODES: [ListMode, string][] = [
  ["none", "No prefix"],
  ["num", "1. 2. 3."],
  ["arrow", "→ Arrow"],
  ["bullet", "• Bullet"],
  ["check", "✓ Check"],
];

const STRIP_PREFIX = /^(?:•|→|✓|-|\d+\.)\s+/;

function arrangeLines(
  raw: string,
  pattern: Pattern,
  pinFirst: boolean,
  pinLast: boolean,
  blankBetween: boolean,
  listMode: ListMode,
): string {
  const cleaned = raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (cleaned.length === 0) return "";

  const head = pinFirst ? cleaned.slice(0, 1) : [];
  const tail = pinLast && cleaned.length > (pinFirst ? 1 : 0) ? cleaned.slice(-1) : [];
  const middleEnd = pinLast && cleaned.length > (pinFirst ? 1 : 0) ? cleaned.length - 1 : cleaned.length;
  const middleStart = pinFirst ? 1 : 0;
  const middleRaw = cleaned.slice(middleStart, middleEnd).map((line) =>
    listMode === "none" ? line : line.replace(STRIP_PREFIX, ""),
  );

  const sorted = middleRaw.slice().sort((a, b) => a.length - b.length);
  let middle: string[];

  if (pattern === "original") {
    middle = middleRaw;
  } else if (pattern === "asc") {
    middle = sorted;
  } else if (pattern === "desc") {
    middle = sorted.slice().reverse();
  } else if (pattern === "pyramid") {
    const left: string[] = [];
    const right: string[] = [];
    sorted.forEach((line, i) => (i % 2 === 0 ? left.push(line) : right.unshift(line)));
    middle = [...left, ...right];
  } else if (pattern === "valley") {
    const desc = sorted.slice().reverse();
    const left: string[] = [];
    const right: string[] = [];
    desc.forEach((line, i) => (i % 2 === 0 ? left.push(line) : right.unshift(line)));
    middle = [...left, ...right];
  } else {
    // Wave: alternate short, long, short, long
    const out: string[] = [];
    let lo = 0;
    let hi = sorted.length - 1;
    while (lo <= hi) {
      out.push(sorted[lo++]);
      if (lo <= hi) out.push(sorted[hi--]);
    }
    middle = out;
  }

  const prefixedMiddle = middle.map((line, i) => {
    if (listMode === "num") return `${i + 1}. ${line}`;
    if (listMode === "arrow") return `→ ${line}`;
    if (listMode === "bullet") return `• ${line}`;
    if (listMode === "check") return `✓ ${line}`;
    return line;
  });

  const sections: string[] = [];
  if (head.length) sections.push(head.join("\n"));
  if (prefixedMiddle.length) sections.push(prefixedMiddle.join(blankBetween ? "\n\n" : "\n"));
  if (tail.length) sections.push(tail.join("\n"));

  return sections.join("\n\n");
}

export function TextStaircase() {
  const router = useRouter();
  const [text, setText] = useStored("wld-staircase", PRESETS[0].text);
  const [pattern, setPattern] = useState<Pattern>("asc");
  const [listMode, setListMode] = useState<ListMode>("none");
  const [pinFirst, setPinFirst] = useState(false);
  const [pinLast, setPinLast] = useState(true);
  const [blankBetween, setBlankBetween] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const pat = p.get("pattern");
    const lst = p.get("list");
    if (pat && PATTERNS.some(([id]) => id === pat)) setPattern(pat as Pattern);
    if (lst && LIST_MODES.some(([id]) => id === lst)) setListMode(lst as ListMode);
    if (p.has("pinFirst")) setPinFirst(p.get("pinFirst") === "1");
    if (p.has("pinLast")) setPinLast(p.get("pinLast") === "1");
    if (p.has("blank")) setBlankBetween(p.get("blank") === "1");
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const p = new URLSearchParams({
      pattern,
      list: listMode,
      pinFirst: pinFirst ? "1" : "0",
      pinLast: pinLast ? "1" : "0",
      blank: blankBetween ? "1" : "0",
    });
    window.history.replaceState(null, "", `?${p.toString()}`);
  }, [pattern, listMode, pinFirst, pinLast, blankBetween, hydrated]);

  const output = arrangeLines(text, pattern, pinFirst, pinLast, blankBetween, listMode);
  const lengths = output.split("\n").filter(Boolean).map((line) => line.length);
  const maxLen = Math.max(1, ...lengths);
  const lineCount = lengths.length;

  function loadPreset(preset: Preset) {
    setText(preset.text);
    setPattern(preset.pattern);
    setPinFirst(preset.pinFirst);
    setPinLast(preset.pinLast);
    setListMode(preset.listMode);
  }

  function openInStudio() {
    sendToStudio(output);
    router.push("/studio");
  }

  return (
    <div className="page">
      <section className="gen">
        <div className="gen-form">
          <h1>Text staircase</h1>
          <p>Reorder your lines by length to create clean visual rhythm that draws the eye down your LinkedIn post.</p>

          <div className="stack">
            <div>
              <span className="field-label">Quick templates</span>
              <div className="row">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    className="btn line mini-btn"
                    onClick={() => loadPreset(preset)}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <label>
              Your lines (one per line)
              <textarea
                rows={8}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Write one sentence or bullet per line…"
              />
            </label>

            <div>
              <span className="field-label">Shape</span>
              <div className="seg seg-wrap" role="group" aria-label="Staircase shape">
                {PATTERNS.map(([id, label]) => (
                  <button key={id} type="button" aria-pressed={pattern === id} onClick={() => setPattern(id)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <label>
              List prefix for middle lines
              <select value={listMode} onChange={(e) => setListMode(e.target.value as ListMode)}>
                {LIST_MODES.map(([id, label]) => (
                  <option key={id} value={id}>{label}</option>
                ))}
              </select>
            </label>

            <div className="stack tight">
              <label className="check-row">
                <input type="checkbox" checked={pinFirst} onChange={(e) => setPinFirst(e.target.checked)} />
                Pin first line as opening hook
              </label>
              <label className="check-row">
                <input type="checkbox" checked={pinLast} onChange={(e) => setPinLast(e.target.checked)} />
                Pin last line as closing takeaway / CTA
              </label>
              <label className="check-row">
                <input type="checkbox" checked={blankBetween} onChange={(e) => setBlankBetween(e.target.checked)} />
                Add blank line spacing between steps
              </label>
            </div>
          </div>
        </div>

        <div>
          <div className="row spread">
            <h2>Live silhouette</h2>
            <span className="tag">{lineCount} lines · {output.length} chars</span>
          </div>
          <p className="note gap-top">Bars show relative line length so you can spot the visual slope before copying.</p>

          <div className="out">
            <article className="stair-preview">
              {output
                ? output.split("\n").map((line, i) =>
                    line ? (
                      <div key={`${i}-${line}`} className="stair-line">
                        <span>{line}</span>
                        <i style={{ width: `${Math.max(8, (line.length / maxLen) * 100)}%` }} />
                      </div>
                    ) : (
                      <div key={`blank-${i}`} className="stair-gap" />
                    ),
                  )
                : "Paste a few lines on the left to build a staircase."}
              {output && (
                <div className="row gap-top">
                  <CopyButton text={output} label="Copy for LinkedIn" linkedInSpacing />
                  <button type="button" className="btn line" onClick={openInStudio}>
                    Open in studio
                  </button>
                  <ShareLinkButton />
                </div>
              )}
            </article>
          </div>
        </div>
      </section>

      <section className="band faq">
        <h2>Tips for staircase posts</h2>
        <details open>
          <summary>Why does line order matter on LinkedIn?</summary>
          <p>Readers scan vertically on phones. Grouping short lines into a rising slope or pyramid pulls the eye naturally toward the payoff instead of hitting a dense wall of text.</p>
        </details>
        <details>
          <summary>Where else can I use a staircase layout?</summary>
          <p>Try it in your LinkedIn About section, comments, hiring posts, newsletter intros, or event summaries, anywhere a short list carries the main point.</p>
        </details>
      </section>
    </div>
  );
}

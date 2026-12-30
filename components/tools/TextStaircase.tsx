"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { sendToStudio, useStored } from "@/lib/useStored";

type Pattern = "asc" | "desc" | "pyramid" | "valley";

const SAMPLE = `Small habits compound fast.
Stop waiting for motivation.
Ship the draft before you think it is ready.
Clear writing beats clever writing every single time.
Show up twice a week.`;

function arrangeLines(raw: string, pattern: Pattern, keepFirst: boolean, blankBetween: boolean): string {
  const lines = raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return "";

  const head = keepFirst ? lines.slice(0, 1) : [];
  const rest = (keepFirst ? lines.slice(1) : lines).slice().sort((a, b) => a.length - b.length);

  let ordered: string[];
  if (pattern === "asc") {
    ordered = rest;
  } else if (pattern === "desc") {
    ordered = rest.slice().reverse();
  } else if (pattern === "pyramid") {
    const left: string[] = [];
    const right: string[] = [];
    rest.forEach((line, i) => (i % 2 === 0 ? left.push(line) : right.unshift(line)));
    ordered = [...left, ...right];
  } else {
    const desc = rest.slice().reverse();
    const left: string[] = [];
    const right: string[] = [];
    desc.forEach((line, i) => (i % 2 === 0 ? left.push(line) : right.unshift(line)));
    ordered = [...left, ...right];
  }

  return [...head, ...ordered].join(blankBetween ? "\n\n" : "\n");
}

const PATTERNS: [Pattern, string][] = [
  ["asc", "Ascending"],
  ["desc", "Descending"],
  ["pyramid", "Pyramid"],
  ["valley", "Reverse pyramid"],
];

export function TextStaircase() {
  const router = useRouter();
  const [text, setText] = useStored("wld-staircase", SAMPLE);
  const [pattern, setPattern] = useState<Pattern>("asc");
  const [keepFirst, setKeepFirst] = useState(false);
  const [blankBetween, setBlankBetween] = useState(false);

  const output = arrangeLines(text, pattern, keepFirst, blankBetween);
  const lengths = output.split("\n").filter(Boolean).map((line) => line.length);
  const maxLen = Math.max(1, ...lengths);

  function openInStudio() {
    sendToStudio(output);
    router.push("/studio");
  }

  return (
    <section className="page gen">
      <div className="gen-form">
        <h1>Text staircase</h1>
        <p>Reorder your lines by length to create visual rhythm that stops the scroll in the LinkedIn feed.</p>
        <div className="stack">
          <label>
            Your lines (one per line)
            <textarea
              rows={7}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Write one sentence or bullet per line…"
            />
          </label>
          <div>
            <span className="field-label">Pattern</span>
            <div className="seg seg-wrap" role="group" aria-label="Staircase pattern">
              {PATTERNS.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={pattern === id}
                  onClick={() => setPattern(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <label className="check-row">
            <input
              type="checkbox"
              checked={keepFirst}
              onChange={(event) => setKeepFirst(event.target.checked)}
            />
            Keep the first line pinned as the hook
          </label>
          <label className="check-row">
            <input
              type="checkbox"
              checked={blankBetween}
              onChange={(event) => setBlankBetween(event.target.checked)}
            />
            Add blank lines between steps
          </label>
        </div>
      </div>

      <div>
        <h2>Preview</h2>
        <p className="note gap-top">Line bars show relative length so you can spot the silhouette.</p>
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
              <div className="row">
                <CopyButton text={output} linkedInSpacing />
                <button type="button" className="btn line" onClick={openInStudio}>
                  Open in studio
                </button>
              </div>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}

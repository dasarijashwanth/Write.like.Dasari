"use client";
import { CopyButton } from "@/components/CopyButton";
import { formatForLinkedIn, getTextStats } from "@/lib/unicode";
import { useStored } from "@/lib/useStored";

// Commonly documented limits. Confirm them before launch.
const LIMITS: [string, number][] = [
  ["Post", 3000],
  ["About section", 2600],
  ["Comment", 1250],
  ["Connection note", 300],
  ["Profile headline", 220],
];

export function Counter() {
  const [text, setText] = useStored(
    "wld-counter",
    "AI engineer building internal tools that save teams hours every week. I write about shipping small and useful.",
  );
  // Use the exact same LinkedIn-normalized string and counting helper as Post Studio.
  const copyReady = formatForLinkedIn(text);
  const stats = getTextStats(copyReady);

  return (
    <section className="page band">
      <h1>Character counter</h1>
      <p className="lead">Paste once, see every LinkedIn field limit — matched exactly with Post Studio.</p>
      <textarea
        className="count-box"
        rows={6}
        aria-label="Text to count"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="row spread gap-top">
        <p className="total" style={{ margin: 0 }}>
          {stats.linkedInChars.toLocaleString("en-US")} LinkedIn chars, {stats.words} words
        </p>
        <CopyButton text={text} label="Copy for LinkedIn" linkedInSpacing />
      </div>
      {(stats.styledExtra > 0 || stats.spacers > 0) && (
        <p className="note gap-top">
          {stats.visibleChars.toLocaleString("en-US")} visible characters
          {stats.styledExtra > 0 ? ` · +${stats.styledExtra} from bold/italic Unicode` : ""}
          {stats.spacers > 0 ? ` · +${stats.spacers} blank-line spacer${stats.spacers === 1 ? "" : "s"}` : ""}
        </p>
      )}
      <div className="stack">
        {LIMITS.map(([label, limit]) => {
          const left = limit - stats.linkedInChars;
          return (
            <div key={label}>
              <div className="row spread">
                <b>{label}</b>
                <span>
                  {Math.abs(left).toLocaleString("en-US")} {left < 0 ? "over" : "left"} of {limit.toLocaleString("en-US")}
                </span>
              </div>
              <div className={left < 0 ? "meter tall over" : "meter tall"}>
                <i style={{ width: `${Math.min(100, (stats.linkedInChars / limit) * 100)}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <p className="note gap-top">
        Bold and italic Unicode letters count as 2 against LinkedIn’s limit. Invisible blank-line spacers are included automatically on copy so LinkedIn keeps your paragraph spacing.
      </p>
    </section>
  );
}

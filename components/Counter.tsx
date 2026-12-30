"use client";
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
  const words = text.match(/\S+/g)?.length ?? 0;

  return (
    <section className="page band">
      <h1>Character counter</h1>
      <p className="lead">Paste once, see every LinkedIn field at the same time.</p>
      <textarea className="count-box" rows={6} aria-label="Text to count" value={text} onChange={(event) => setText(event.target.value)} />
      <p className="total">{text.length.toLocaleString("en-US")} characters, {words} words</p>
      <div className="stack">
        {LIMITS.map(([label, limit]) => {
          const left = limit - text.length;
          return (
            <div key={label}>
              <div className="row spread">
                <b>{label}</b>
                <span>{Math.abs(left).toLocaleString("en-US")} {left < 0 ? "over" : "left"} of {limit.toLocaleString("en-US")}</span>
              </div>
              <div className={left < 0 ? "meter tall over" : "meter tall"}>
                <i style={{ width: `${Math.min(100, (text.length / limit) * 100)}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <p className="note gap-top">Bold and italic Unicode letters are counted as two.</p>
    </section>
  );
}

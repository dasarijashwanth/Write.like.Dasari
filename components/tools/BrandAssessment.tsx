"use client";
import Link from "next/link";
import { useStored } from "@/lib/useStored";
import { CopyButton } from "@/components/CopyButton";

interface Pillar {
  id: string;
  name: string;
  fix: string;
  href: string;
  cta: string;
  statements: string[];
}

const PILLARS: Pillar[] = [
  {
    id: "clarity",
    name: "Positioning & clarity",
    fix: "Tighten who you help and the outcome you're known for into one plain sentence.",
    href: "/tools/archetype",
    cta: "Take archetype quiz",
    statements: [
      "A stranger can tell what I do and who I help within 5 seconds.",
      "I know the 2 or 3 core topics I want to be remembered for.",
    ],
  },
  {
    id: "profile",
    name: "Headline & About section",
    fix: "Rewrite your headline inside 220 characters and open your About with a clear story.",
    href: "/generate/headlines",
    cta: "Open headline generator",
    statements: [
      "My headline highlights value and keywords, not just a job title.",
      "My About section explains my impact and invites people to reach out.",
    ],
  },
  {
    id: "visuals",
    name: "Visual first impression",
    fix: "Replace the default gray/blue banner with a clean custom background that reinforces your focus.",
    href: "/tools/banners",
    cta: "Make a banner",
    statements: [
      "My profile photo is crisp, friendly, and well-lit.",
      "My banner visually supports my brand without crowding my headshot.",
    ],
  },
  {
    id: "content",
    name: "Content consistency",
    fix: "Pick a sustainable 2 to 3 post rhythm using the weekly content planner.",
    href: "/tools/content-planner",
    cta: "Plan your week",
    statements: [
      "I publish or share useful thinking at least once a week.",
      "My posts open with strong first lines and are easy to scan on mobile.",
    ],
  },
  {
    id: "network",
    name: "Network & proof",
    fix: "Add concrete outcomes to your Experience and spend 10 minutes replying thoughtfully to peers.",
    href: "/studio",
    cta: "Open studio",
    statements: [
      "My profile includes concrete examples, projects, or results.",
      "I regularly leave thoughtful comments on people in my field.",
    ],
  },
];

const RATING_LABELS = ["Not yet", "Partly", "Solid", "Strong"];

export function BrandAssessment() {
  const defaults: Record<string, number> = {};
  PILLARS.forEach((p) => p.statements.forEach((_, idx) => { defaults[`${p.id}-${idx}`] = 2; }));
  const [scores, setScores] = useStored<Record<string, number>>("wld-brand-assessment", defaults);

  const pillarTotals = PILLARS.map((p) => {
    const sum = p.statements.reduce((acc, _, idx) => acc + (scores[`${p.id}-${idx}`] ?? 0), 0);
    const max = p.statements.length * 3;
    return { ...p, pct: Math.round((sum / max) * 100) };
  });

  const overall = Math.round(pillarTotals.reduce((acc, p) => acc + p.pct, 0) / PILLARS.length);
  const weakest = pillarTotals.slice().sort((a, b) => a.pct - b.pct).slice(0, 2);

  const summary = `Personal Brand Assessment: ${overall}/100\n${pillarTotals
    .map((p) => `• ${p.name}: ${p.pct}%`)
    .join("\n")}\n\nTop priorities:\n${weakest.map((p) => `→ ${p.name}: ${p.fix}`).join("\n")}`;

  return (
    <section className="page band">
      <div className="row spread">
        <div>
          <h1>Personal brand assessment</h1>
          <p className="lead">Rate ten simple statements to score your LinkedIn brand and pinpoint the highest-leverage fixes.</p>
        </div>
        <div className="score-pill">
          <strong>{overall}</strong>
          <span>/ 100</span>
        </div>
      </div>

      <div className="assessment-grid gap-top">
        <div className="stack">
          {PILLARS.map((p) => (
            <section key={p.id} className="quiz-card">
              <h3>{p.name}</h3>
              {p.statements.map((stmt, idx) => {
                const key = `${p.id}-${idx}`;
                const val = scores[key] ?? 0;
                return (
                  <div key={stmt} className="rate-row">
                    <p>{stmt}</p>
                    <div className="seg seg-wrap" role="group" aria-label={stmt}>
                      {RATING_LABELS.map((label, scoreVal) => (
                        <button
                          key={label}
                          type="button"
                          aria-pressed={val === scoreVal}
                          onClick={() => setScores((cur) => ({ ...cur, [key]: scoreVal }))}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </section>
          ))}
        </div>

        <aside className="assessment-aside">
          <div className="panel-soft sticky-panel">
            <div className="row spread">
              <h3>Breakdown</h3>
              <CopyButton text={summary} label="Copy" />
            </div>
            <div className="stack">
              {pillarTotals.map((p) => (
                <div key={p.id}>
                  <div className="row spread">
                    <b>{p.name}</b>
                    <span>{p.pct}%</span>
                  </div>
                  <div className={p.pct < 55 ? "meter over" : "meter"}>
                    <i style={{ width: `${p.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="gap-top-lg">
              <h3>Focus here first</h3>
              {weakest.map((p) => (
                <div key={p.id} className="fix-item">
                  <b>{p.name}</b>
                  <p className="note">{p.fix}</p>
                  <Link className="btn line" href={p.href}>
                    {p.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

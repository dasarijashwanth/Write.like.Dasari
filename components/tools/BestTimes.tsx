"use client";
import { useEffect, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { ShareLinkButton } from "@/components/ShareLinkButton";

type AccountType = "typical" | "top" | "company";
type Audience = "b2b" | "tech" | "founders" | "creative" | "recruiting";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SLOTS = ["07:00", "09:00", "11:00", "13:00", "15:00", "17:00", "19:00"];

const REGIONS = [
  { id: "us-east", label: "United States (Eastern)", shift: 0, note: "Strong early business check-ins around 08:00 to 11:00 EST." },
  { id: "us-west", label: "United States (Pacific)", shift: 0, note: "Pair mornings with late-morning overlap for East Coast readers." },
  { id: "uk", label: "United Kingdom (GMT/BST)", shift: 0, note: "Tuesday to Thursday mid-mornings lead, with quiet Sunday evening reading." },
  { id: "eu", label: "Europe (CET/CEST)", shift: 0, note: "Mid-morning breaks and post-lunch check-ins perform steadily." },
  { id: "in", label: "India (IST)", shift: 1, note: "Activity often runs slightly later into late morning and early evening." },
  { id: "apac", label: "Australia / APAC", shift: 0, note: "Morning commute windows and early afternoon breaks work well." },
];

const ACCOUNT_TYPES: Record<AccountType, { label: string; desc: string; mod: number[][] }> = {
  typical: {
    label: "Typical personal profile",
    desc: "Steady weekday morning habits while peers open LinkedIn before meetings.",
    mod: [
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0],
    ],
  },
  top: {
    label: "High-reach creator profile",
    desc: "Broader readership creates earlier peaks and stronger weekend tails.",
    mod: [
      [1, 0, 0, 0, 0, 0, 0],
      [1, 0, 0, 1, 0, 0, 0],
      [1, 0, 0, 1, 0, 0, 0],
      [1, 0, 0, 0, 0, 0, 0],
      [1, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 0, 0, 0, 0],
      [0, 0, 0, 1, 1, 1, 1],
    ],
  },
  company: {
    label: "Company page",
    desc: "Strictly stronger during core Tuesday to Thursday business hours; quieter evenings & weekends.",
    mod: [
      [-1, 0, 0, 0, -1, -1, -1],
      [0, 0, 0, 0, 0, -1, -1],
      [0, 0, 0, 0, 0, -1, -1],
      [0, 0, 0, 0, -1, -1, -1],
      [-1, 0, 0, -1, -1, -1, -1],
      [-1, -1, -1, -1, -1, -1, -1],
      [-1, -1, -1, -1, -1, -1, -1],
    ],
  },
};

const BASE_AUDIENCES: Record<Audience, { label: string; note: string; scores: number[][] }> = {
  b2b: {
    label: "B2B & SaaS buyers",
    note: "Mid-week mornings perform strongest while teams plan sprints and review feeds between calls.",
    scores: [
      [2, 3, 3, 2, 2, 1, 1],
      [3, 5, 5, 3, 2, 2, 1],
      [3, 5, 4, 4, 3, 2, 1],
      [3, 5, 5, 3, 2, 1, 1],
      [2, 4, 3, 2, 1, 1, 1],
      [1, 2, 2, 1, 1, 1, 1],
      [1, 1, 2, 2, 2, 2, 2],
    ],
  },
  tech: {
    label: "Software, AI & engineering",
    note: "Engineers engage during early focus breaks and right after lunch, with Tuesday to Thursday peaks.",
    scores: [
      [2, 4, 3, 3, 2, 2, 1],
      [3, 5, 4, 4, 3, 2, 2],
      [3, 5, 5, 4, 3, 2, 1],
      [3, 4, 5, 3, 2, 2, 1],
      [2, 3, 3, 2, 1, 1, 1],
      [1, 2, 2, 2, 1, 1, 1],
      [1, 1, 2, 2, 2, 2, 2],
    ],
  },
  founders: {
    label: "Founders & executives",
    note: "Early mornings before calendars fill and Sunday evenings catch reflective reading.",
    scores: [
      [4, 4, 2, 2, 1, 1, 1],
      [5, 5, 3, 2, 2, 1, 2],
      [4, 5, 3, 2, 2, 2, 2],
      [5, 5, 4, 2, 2, 1, 1],
      [4, 3, 2, 1, 1, 1, 1],
      [2, 3, 2, 1, 1, 1, 1],
      [1, 2, 2, 2, 3, 4, 3],
    ],
  },
  creative: {
    label: "Design, content & marketing",
    note: "Creative audiences browse steadily across late mornings and mid-afternoons, including Fridays.",
    scores: [
      [2, 4, 4, 3, 2, 2, 1],
      [3, 5, 5, 4, 3, 2, 1],
      [3, 5, 5, 4, 3, 2, 1],
      [3, 5, 4, 4, 3, 2, 1],
      [2, 4, 4, 3, 2, 1, 1],
      [1, 2, 3, 2, 1, 1, 1],
      [1, 2, 2, 3, 3, 2, 1],
    ],
  },
  recruiting: {
    label: "Job seekers & hiring teams",
    note: "Monday to Wednesday mornings lead for open roles, with a smaller Sunday evening bump.",
    scores: [
      [3, 5, 4, 3, 2, 1, 1],
      [3, 5, 5, 3, 2, 1, 1],
      [3, 5, 5, 3, 2, 1, 1],
      [2, 4, 4, 3, 2, 1, 1],
      [2, 3, 2, 1, 1, 1, 1],
      [1, 2, 2, 1, 1, 1, 1],
      [1, 2, 2, 3, 3, 3, 2],
    ],
  },
};

function clampScore(v: number) {
  return Math.max(1, Math.min(5, v));
}

function shiftRow(row: number[], shift: number): number[] {
  if (!shift) return row;
  const out = row.slice();
  return out.map((_, i) => row[(i - shift + row.length) % row.length]);
}

export function BestTimes() {
  const [account, setAccount] = useState<AccountType>("typical");
  const [audience, setAudience] = useState<Audience>("b2b");
  const [regionId, setRegionId] = useState("us-east");
  const [picked, setPicked] = useState<{ day: string; slot: string; score: number } | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const a = params.get("account");
    const aud = params.get("audience");
    const reg = params.get("region");
    if (a && a in ACCOUNT_TYPES) setAccount(a as AccountType);
    if (aud && aud in BASE_AUDIENCES) setAudience(aud as Audience);
    if (reg && REGIONS.some((r) => r.id === reg)) setRegionId(reg);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams({ account, audience, region: regionId });
    window.history.replaceState(null, "", `?${params.toString()}`);
  }, [account, audience, regionId, hydrated]);

  const region = REGIONS.find((r) => r.id === regionId) ?? REGIONS[0];
  const base = BASE_AUDIENCES[audience];
  const mod = ACCOUNT_TYPES[account].mod;

  const matrix = base.scores.map((row, d) =>
    shiftRow(row, region.shift).map((score, s) => clampScore(score + mod[d][s])),
  );

  const flat: { day: string; slot: string; score: number }[] = [];
  const dayTotals = matrix.map((row, d) => {
    const sum = row.reduce((a, b) => a + b, 0);
    row.forEach((score, s) => flat.push({ day: DAYS[d], slot: SLOTS[s], score }));
    return { day: DAYS[d], sum, avg: sum / row.length };
  });
  const maxDaySum = Math.max(1, ...dayTotals.map((d) => d.sum));
  const best = flat.slice().sort((a, b) => b.score - a.score).slice(0, 5);
  const avoid = flat.slice().sort((a, b) => a.score - b.score).slice(0, 3);

  const summary = `Best LinkedIn posting windows (${ACCOUNT_TYPES[account].label} · ${base.label} · ${region.label}):\n${best
    .map((item) => `→ ${item.day} around ${item.slot}`)
    .join("\n")}`;

  return (
    <div className="page">
      <section className="band">
        <h1>Best times to post</h1>
        <p className="lead">
          Compare posting windows across account types, audience focus, and region using your target audience’s local clock.
        </p>

        <div className="seg seg-wrap gap-top" role="group" aria-label="Account type">
          {(Object.entries(ACCOUNT_TYPES) as [AccountType, { label: string }][]).map(([id, item]) => (
            <button key={id} type="button" aria-pressed={account === id} onClick={() => setAccount(id)}>
              {item.label}
            </button>
          ))}
        </div>

        <div className="tool-controls">
          <label>
            Audience focus
            <select value={audience} onChange={(e) => setAudience(e.target.value as Audience)}>
              {Object.entries(BASE_AUDIENCES).map(([id, item]) => (
                <option key={id} value={id}>{item.label}</option>
              ))}
            </select>
          </label>
          <label>
            Country / region (audience local clock)
            <select value={regionId} onChange={(e) => setRegionId(e.target.value)}>
              {REGIONS.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>
        </div>

        <p className="note gap-top">{ACCOUNT_TYPES[account].desc} {region.note}</p>

        <div className="heat-wrap">
          <div className="heatmap seven" role="table" aria-label="Weekly engagement heatmap">
            <div className="heat-head" />
            {SLOTS.map((slot) => (
              <div key={slot} className="heat-head">{slot}</div>
            ))}
            {DAYS.map((day, d) => (
              <div key={day} className="heat-row">
                <div className="heat-day">{day}</div>
                {SLOTS.map((slot, s) => {
                  const score = matrix[d][s];
                  const isPicked = picked?.day === day && picked?.slot === slot;
                  return (
                    <button
                      type="button"
                      key={`${day}-${slot}`}
                      className={`heat-cell s${score}${isPicked ? " picked" : ""}`}
                      onClick={() => setPicked({ day, slot, score })}
                      title={`${day} ${slot}: ${score}/5`}
                    >
                      <span>{score === 5 ? "Peak" : score === 4 ? "High" : score === 3 ? "Good" : score === 2 ? "Low" : "Quiet"}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {picked && (
          <div className="panel-accent gap-top">
            <div className="row spread">
              <b>{picked.day} at {picked.slot} ({region.label})</b>
              <span className="tag">{picked.score} / 5 strength</span>
            </div>
            <p className="note gap-top">
              {picked.score >= 4
                ? "Strong early-engagement window. Stay active for 15 to 20 minutes after posting to reply to early comments."
                : picked.score === 3
                  ? "Solid secondary slot, useful when you post more than 3 times a week."
                  : "Quieter window. Good for experimenting with evergreen drafts, or move it into a Tuesday to Thursday morning slot."}
            </p>
          </div>
        )}

        <div className="two-col gap-top-lg">
          <div className="panel-soft" style={{ marginTop: 0 }}>
            <div className="row spread">
              <h3>Top 5 windows</h3>
              <div className="row">
                <ShareLinkButton />
                <CopyButton text={summary} label="Copy windows" />
              </div>
            </div>
            <div className="pill-row">
              {best.map((item) => (
                <span key={`${item.day}-${item.slot}`} className="pill">
                  <b>{item.day}</b> {item.slot}
                </span>
              ))}
            </div>
            <p className="note gap-top">
              <b>Quietest times:</b> {avoid.map((a) => `${a.day} ${a.slot}`).join(" · ")}
            </p>
          </div>

          <div className="panel-soft" style={{ marginTop: 0 }}>
            <h3>Day-of-week activity</h3>
            <div className="day-bars gap-top">
              {dayTotals.map((item) => (
                <div key={item.day} className="day-bar-col">
                  <div className="day-bar-track">
                    <i style={{ height: `${Math.round((item.sum / maxDaySum) * 100)}%` }} />
                  </div>
                  <span>{item.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="note gap-top">
          These curves are directional starting patterns rather than live account analytics. Track your own results for 30 days to lock in your best slot.
        </p>
      </section>

      <section className="band faq">
        <h2>Questions about posting times</h2>
        <details open>
          <summary>Why does timing matter on LinkedIn?</summary>
          <p>Strong early comments and saves in the first hour help LinkedIn decide how widely to show a post. Posting when your audience is awake and checking feeds removes one easy obstacle.</p>
        </details>
        <details>
          <summary>Do company pages and personal profiles peak at the same time?</summary>
          <p>Usually not. Personal profiles often see early-morning and light weekend browsing, while company pages skew heavily toward core Tuesday to Thursday work hours.</p>
        </details>
      </section>
    </div>
  );
}

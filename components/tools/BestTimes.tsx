"use client";
import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";

type Audience = "b2b" | "tech" | "founders" | "creative" | "recruiting";

interface WindowData {
  label: string;
  note: string;
  /** 5 days (Mon-Fri) x 6 slots (7am, 9am, 11am, 1pm, 3pm, 5pm) scored 1-5 */
  scores: number[][];
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SLOTS = ["07:00", "09:00", "11:00", "13:00", "15:00", "17:00"];

const DATA: Record<Audience, WindowData> = {
  b2b: {
    label: "B2B & SaaS buyers",
    note: "Mid-week mornings perform strongest while teams plan sprints and check feeds before meetings.",
    scores: [
      [2, 3, 2, 2, 1, 1], // Mon
      [3, 5, 5, 3, 2, 1], // Tue
      [3, 5, 4, 4, 3, 1], // Wed
      [3, 5, 5, 3, 2, 1], // Thu
      [2, 3, 2, 1, 1, 1], // Fri
      [1, 2, 2, 1, 1, 1], // Sat
      [1, 1, 2, 2, 2, 2], // Sun
    ],
  },
  tech: {
    label: "Software, AI & engineering",
    note: "Engineers engage during early focus breaks and just after lunch, with steady Tuesday–Thursday peaks.",
    scores: [
      [2, 4, 3, 3, 2, 2],
      [3, 5, 4, 4, 3, 2],
      [3, 5, 5, 4, 3, 2],
      [3, 4, 5, 3, 2, 2],
      [2, 3, 3, 2, 1, 1],
      [1, 2, 2, 2, 1, 1],
      [1, 1, 2, 2, 2, 2],
    ],
  },
  founders: {
    label: "Founders & executives",
    note: "Early mornings before calendars fill and Sunday evenings often catch reflective founder traffic.",
    scores: [
      [4, 4, 2, 2, 1, 1],
      [5, 5, 3, 2, 2, 1],
      [4, 5, 3, 2, 2, 2],
      [5, 5, 4, 2, 2, 1],
      [4, 3, 2, 1, 1, 1],
      [2, 3, 2, 1, 1, 1],
      [1, 2, 2, 2, 3, 4],
    ],
  },
  creative: {
    label: "Design, content & marketing",
    note: "Creative audiences stay active across late mornings and mid-afternoons, including lighter Friday threads.",
    scores: [
      [2, 4, 4, 3, 2, 1],
      [3, 5, 5, 4, 3, 2],
      [3, 5, 5, 4, 3, 2],
      [3, 5, 4, 4, 3, 2],
      [2, 4, 4, 3, 2, 1],
      [1, 2, 3, 2, 1, 1],
      [1, 2, 2, 3, 3, 2],
    ],
  },
  recruiting: {
    label: "Job seekers & hiring teams",
    note: "Tuesday and Wednesday mornings lead for active hiring posts, with a smaller Sunday evening bump.",
    scores: [
      [3, 5, 4, 3, 2, 1],
      [3, 5, 5, 3, 2, 1],
      [3, 5, 5, 3, 2, 1],
      [2, 4, 4, 3, 2, 1],
      [2, 3, 2, 1, 1, 1],
      [1, 2, 2, 1, 1, 1],
      [1, 2, 2, 3, 3, 3],
    ],
  },
};

const TIMEZONES = [
  ["local", "Audience local time (base)"],
  ["EST", "US Eastern (EST/EDT)"],
  ["PST", "US Pacific (PST/PDT)"],
  ["GMT", "UK / London (GMT/BST)"],
  ["CET", "Central Europe (CET/CEST)"],
  ["IST", "India (IST)"],
];

export function BestTimes() {
  const [audience, setAudience] = useState<Audience>("b2b");
  const [tz, setTz] = useState("EST");
  const info = DATA[audience];

  const topSlots: { day: string; slot: string; score: number }[] = [];
  info.scores.forEach((row, d) => {
    row.forEach((score, s) => {
      topSlots.push({ day: DAYS[d], slot: SLOTS[s], score });
    });
  });
  const best = topSlots
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const summary = `Best LinkedIn windows for ${info.label} (${tz}):\n${best
    .map((item) => `→ ${item.day} around ${item.slot}`)
    .join("\n")}`;

  return (
    <section className="page band">
      <h1>Best times to post</h1>
      <p className="lead">
        Pick your primary audience to see general high-engagement posting windows in their local timezone.
      </p>

      <div className="tool-controls">
        <label>
          Audience
          <select value={audience} onChange={(e) => setAudience(e.target.value as Audience)}>
            {Object.entries(DATA).map(([id, item]) => (
              <option key={id} value={id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Target audience timezone
          <select value={tz} onChange={(e) => setTz(e.target.value)}>
            {TIMEZONES.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="note gap-top">{info.note} Times reflect the target audience’s clock ({tz}).</p>

      <div className="heat-wrap">
        <div className="heatmap" role="table" aria-label="Weekly engagement heatmap">
          <div className="heat-head" />
          {SLOTS.map((slot) => (
            <div key={slot} className="heat-head">
              {slot}
            </div>
          ))}
          {DAYS.map((day, d) => (
            <div key={day} className="heat-row">
              <div className="heat-day">{day}</div>
              {SLOTS.map((slot, s) => {
                const score = info.scores[d][s];
                return (
                  <div
                    key={`${day}-${slot}`}
                    className={`heat-cell s${score}`}
                    title={`${day} ${slot} (${tz}): ${score}/5`}
                  >
                    <span>{score === 5 ? "Peak" : score === 4 ? "High" : score === 3 ? "Good" : score === 2 ? "Low" : "Quiet"}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="panel-soft">
        <div className="row spread">
          <h3>Top 5 posting windows</h3>
          <CopyButton text={summary} label="Copy windows" />
        </div>
        <div className="pill-row">
          {best.map((item) => (
            <span key={`${item.day}-${item.slot}`} className="pill">
              <b>{item.day}</b> {item.slot} {tz !== "local" ? tz : ""}
            </span>
          ))}
        </div>
        <p className="note gap-top">
          Consistency beats chasing a magic minute. Treat these as starting windows, then test against your own analytics over 30 days.
        </p>
      </div>
    </section>
  );
}

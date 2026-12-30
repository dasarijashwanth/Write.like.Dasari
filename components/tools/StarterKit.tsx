"use client";
import Link from "next/link";
import { useStored } from "@/lib/useStored";

interface DayItem {
  day: number;
  title: string;
  task: string;
  prompt: string;
  href: string;
  cta: string;
}

const DAYS: DayItem[] = [
  {
    day: 1,
    title: "Clarify your positioning",
    task: "Define the one problem you solve, who experiences it, and the voice that feels most natural to you.",
    prompt: "Write down one sentence: “I help [who] achieve [what] by [how].”",
    href: "/tools/archetype",
    cta: "Find your archetype",
  },
  {
    day: 2,
    title: "Sharpen your headline",
    task: "Move past a bare job title. Put role, value, and searchable keywords inside 220 characters.",
    prompt: "Pick 2 or 3 keywords a recruiter or buyer would actually type into LinkedIn search.",
    href: "/generate/headlines",
    cta: "Open headline generator",
  },
  {
    day: 3,
    title: "Refresh your visual banner",
    task: "Swap out the default background for a calm, legible 1584 × 396 banner with safe clearance around your photo.",
    prompt: "Less is more: one short value statement or clean brand pattern beats a crowded collage.",
    href: "/tools/banners",
    cta: "Create your banner",
  },
  {
    day: 4,
    title: "Rewrite your About section",
    task: "Open with two specific lines that earn the click, then share what you focus on and one proof point.",
    prompt: "Avoid buzzwords like “results-driven” or “passionate”. Use plain verbs and short lines.",
    href: "/generate/about",
    cta: "Open About writer",
  },
  {
    day: 5,
    title: "Audit your industry & proof",
    task: "Choose the most accurate LinkedIn industry and add one concrete project or number to your Experience.",
    prompt: "Remember: you can temporarily turn off “Share profile updates” in LinkedIn visibility settings while editing.",
    href: "/tools/industry-finder",
    cta: "Open industry finder",
  },
  {
    day: 6,
    title: "Build a sustainable weekly plan",
    task: "Choose 2 or 3 posting slots you can genuinely keep for the next month without burning out.",
    prompt: "Pair one quick text lesson with one deeper story or carousel each week.",
    href: "/tools/content-planner",
    cta: "Plan your week",
  },
  {
    day: 7,
    title: "Write & format your first post",
    task: "Draft a sharp post, test how the fold looks on phone and desktop, and publish it in a peak window.",
    prompt: "End with one real question and stay around 15 minutes to reply to early comments.",
    href: "/studio",
    cta: "Open studio",
  },
];

export function StarterKit() {
  const [done, setDone] = useStored<Record<number, boolean>>("wld-starter-kit", {});
  const completedCount = DAYS.filter((d) => done[d.day]).length;

  function toggle(day: number) {
    setDone((cur) => ({ ...cur, [day]: !cur[day] }));
  }

  return (
    <section className="page band">
      <div className="row spread">
        <div>
          <h1>7-day brand starter kit</h1>
          <p className="lead">A calm, practical sequence to clarify your message and upgrade your LinkedIn presence in one week.</p>
        </div>
        <div className="score-pill">
          <strong>{completedCount}</strong>
          <span>/ 7 days</span>
        </div>
      </div>

      <div className="meter tall gap-top">
        <i style={{ width: `${(completedCount / 7) * 100}%` }} />
      </div>

      <div className="kit-list gap-top">
        {DAYS.map((item) => {
          const isDone = Boolean(done[item.day]);
          return (
            <article key={item.day} className={isDone ? "kit-card done" : "kit-card"}>
              <button
                type="button"
                className="kit-check"
                aria-pressed={isDone}
                aria-label={`Mark day ${item.day} complete`}
                onClick={() => toggle(item.day)}
              >
                {isDone ? "✓" : item.day}
              </button>
              <div className="kit-body">
                <div className="row spread">
                  <h3>Day {item.day}: {item.title}</h3>
                  <span className="tag">{isDone ? "Done" : "To do"}</span>
                </div>
                <p>{item.task}</p>
                <p className="note gap-top"><b>Prompt:</b> {item.prompt}</p>
                <div className="row gap-top">
                  <Link className="btn line" href={item.href}>{item.cta}</Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

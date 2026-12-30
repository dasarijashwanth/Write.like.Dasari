"use client";
import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { useStored } from "@/lib/useStored";

type Goal = "authority" | "clients" | "hiring" | "jobsearch";
type Budget = "2h" | "4h" | "6h";

interface PlanItem {
  day: string;
  format: string;
  pillar: string;
  angle: string;
  time: string;
  href: string;
}

const GOALS: Record<Goal, { label: string; focus: string; pillars: string[] }> = {
  authority: {
    label: "Build authority & audience",
    focus: "Share clear takeaways, frameworks, and honest lessons from your day-to-day work.",
    pillars: ["How-to breakdown", "Sharp opinion", "Case lesson", "Behind the scenes", "Community question"],
  },
  clients: {
    label: "Attract clients & leads",
    focus: "Show the problems you solve, proof of how you think, and simple ways to start a conversation.",
    pillars: ["Client problem", "Process carousel", "Result & proof", "Myth-busting", "Soft offer CTA"],
  },
  hiring: {
    label: "Grow team & employer brand",
    focus: "Make how your team works visible so strong candidates recognize themselves in your posts.",
    pillars: ["Team culture", "Role spotlight", "Engineering/work lesson", "Hiring insight", "Open role CTA"],
  },
  jobsearch: {
    label: "Stand out for your next role",
    focus: "Document projects, trade-offs, and practical skills recruiters can verify at a glance.",
    pillars: ["Project breakdown", "Skill takeaway", "Tool comparison", "Problem solved", "Career reflection"],
  },
};

const FORMATS_BY_BUDGET: Record<Budget, { label: string; count: number; formats: string[]; mins: string[] }> = {
  "2h": {
    label: "2 hours / week (2 posts)",
    count: 2,
    formats: ["Short text post", "Checklist / list post"],
    mins: ["45 min", "55 min"],
  },
  "4h": {
    label: "4 hours / week (3 posts)",
    count: 3,
    formats: ["Story text post", "6-slide carousel", "Sharp take / Q&A"],
    mins: ["60 min", "90 min", "45 min"],
  },
  "6h": {
    label: "6+ hours / week (5 posts)",
    count: 5,
    formats: ["Hook + story post", "6-slide carousel", "List / framework", "Annotated screenshot", "Community question"],
    mins: ["55 min", "90 min", "50 min", "55 min", "35 min"],
  },
};

const DAY_SETS: Record<number, string[]> = {
  2: ["Tuesday", "Thursday"],
  3: ["Tuesday", "Wednesday", "Friday"],
  5: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
};

const LINK_FOR_FORMAT = (format: string) =>
  format.includes("carousel") ? "/carousel" : format.includes("Hook") ? "/generate/hooks" : "/generate/post";

export function ContentPlanner() {
  const [goal, setGoal] = useStored<Goal>("wld-plan-goal", "authority");
  const [budget, setBudget] = useStored<Budget>("wld-plan-budget", "4h");
  const [topic, setTopic] = useStored("wld-plan-topic", "AI tooling and product design");

  const goalInfo = GOALS[goal];
  const budgetInfo = FORMATS_BY_BUDGET[budget];
  const days = DAY_SETS[budgetInfo.count];

  const items: PlanItem[] = days.map((day, i) => {
    const pillar = goalInfo.pillars[i % goalInfo.pillars.length];
    const format = budgetInfo.formats[i];
    return {
      day,
      format,
      pillar,
      angle: `Write a ${format.toLowerCase()} about "${topic.trim() || "your niche"}" focused on ${pillar.toLowerCase()}.`,
      time: budgetInfo.mins[i],
      href: LINK_FOR_FORMAT(format),
    };
  });

  const exportText = `Weekly LinkedIn Content Plan\nGoal: ${goalInfo.label}\nNiche: ${topic}\nBudget: ${budgetInfo.label}\n\n${items
    .map((item) => `${item.day} — ${item.format} (${item.pillar}, ~${item.time})\n${item.angle}`)
    .join("\n\n")}`;

  return (
    <section className="page gen">
      <div className="gen-form">
        <h1>Weekly content mix planner</h1>
        <p>Pick your goal and weekly time budget. Get a balanced format and topic mix you can actually keep up with.</p>
        <div className="stack">
          <label>
            Main goal
            <select value={goal} onChange={(e) => setGoal(e.target.value as Goal)}>
              {Object.entries(GOALS).map(([id, item]) => (
                <option key={id} value={id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Weekly time budget
            <select value={budget} onChange={(e) => setBudget(e.target.value as Budget)}>
              {Object.entries(FORMATS_BY_BUDGET).map(([id, item]) => (
                <option key={id} value={id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Core topic or niche
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. B2B SaaS growth, data engineering, leadership"
            />
          </label>
          <p className="note">{goalInfo.focus}</p>
        </div>
      </div>

      <div>
        <div className="row spread">
          <h2>Your weekly plan</h2>
          <CopyButton text={exportText} label="Copy plan" />
        </div>
        <p className="note gap-top">Leave 15 minutes after publishing to reply to early comments.</p>
        <div className="out">
          {items.map((item) => (
            <article key={item.day} className="plan-card">
              <div className="row spread">
                <b>{item.day}</b>
                <span className="tag">{item.format}</span>
              </div>
              <h3>{item.pillar}</h3>
              <p className="note">{item.angle}</p>
              <div className="row spread gap-top">
                <span className="note">Est. prep: {item.time}</span>
                <Link className="btn line" href={item.href}>
                  {item.format.includes("carousel") ? "Open carousel maker" : "Draft this post"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

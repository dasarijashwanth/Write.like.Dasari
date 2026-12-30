"use client";
import { useState } from "react";
import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";

type ArchetypeId = "builder" | "strategist" | "teacher" | "connector";

interface Archetype {
  name: string;
  tagline: string;
  strengths: string[];
  formats: string[];
  headlineFormula: string;
}

const ARCHETYPES: Record<ArchetypeId, Archetype> = {
  builder: {
    name: "The Builder",
    tagline: "You earn trust by showing real work, trade-offs, and shipped outcomes.",
    strengths: ["Turning messy problems into working systems", "Practical proof over abstract theory", "Momentum and clarity"],
    formats: ["Before/after breakdowns", "Build-in-public updates", "Short demo carousels"],
    headlineFormula: "[Role] | Building [specific thing] for [audience] — sharing what works",
  },
  strategist: {
    name: "The Strategist",
    tagline: "You connect dots across trends, numbers, and decisions others miss.",
    strengths: ["Clear frameworks and pattern spotting", "Calm, opinionated points of view", "Decision-level clarity"],
    formats: ["Sharp industry takes", "Comparison frameworks", "Checklist carousels"],
    headlineFormula: "[Role] helping [audience] make better calls on [core domain]",
  },
  teacher: {
    name: "The Teacher",
    tagline: "You simplify hard topics so readers leave feeling sharper right away.",
    strengths: ["Plain-language explanations", "Memorable examples", "Generous, repeatable processes"],
    formats: ["Step-by-step guides", "Myth vs. reality posts", "Annotated templates"],
    headlineFormula: "[Role] | Explaining [complex topic] simply for [audience]",
  },
  connector: {
    name: "The Connector",
    tagline: "You bring people, stories, and perspectives together to spark momentum.",
    strengths: ["Warm, human storytelling", "Listening and surfacing great voices", "Community energy"],
    formats: ["Lessons from conversations", "Spotlight posts", "Open discussion prompts"],
    headlineFormula: "[Role] connecting [audience] around [shared mission or craft]",
  },
};

const QUESTIONS: { q: string; options: [string, ArchetypeId][] }[] = [
  {
    q: "When you finish a hard project, what excites you most to share?",
    options: [
      ["The exact artifact, workflow, or result we shipped", "builder"],
      ["The trade-off or decision that changed the outcome", "strategist"],
      ["The simple framework someone else can copy tomorrow", "teacher"],
      ["The people who made it happen and what we learned together", "connector"],
    ],
  },
  {
    q: "How do teammates usually describe your value?",
    options: [
      ["“They get things out the door fast and cleanly.”", "builder"],
      ["“They see three steps ahead before we commit.”", "strategist"],
      ["“They make complicated stuff click in five minutes.”", "teacher"],
      ["“They get the right people talking and aligned.”", "connector"],
    ],
  },
  {
    q: "Which post feels easiest for you to write on a Tuesday morning?",
    options: [
      ["A quick breakdown of a problem I fixed this week", "builder"],
      ["Why a common industry habit stops working at scale", "strategist"],
      ["Three mistakes beginners make and how to avoid them", "teacher"],
      ["A question I asked five peers and what they said", "connector"],
    ],
  },
  {
    q: "What kind of reaction matters most to you?",
    options: [
      ["“Can you show how you built that?”", "builder"],
      ["“This changed how I’m thinking about next quarter.”", "strategist"],
      ["“Saving this for my team.”", "teacher"],
      ["“Tagging someone who should be part of this.”", "connector"],
    ],
  },
  {
    q: "Pick the voice that feels most natural to you:",
    options: [
      ["Direct, concrete, no fluff", "builder"],
      ["Crisp, analytical, slightly contrarian", "strategist"],
      ["Clear, patient, encouraging", "teacher"],
      ["Warm, curious, conversational", "connector"],
    ],
  },
];

export function ArchetypeQuiz() {
  const [answers, setAnswers] = useState<Record<number, ArchetypeId>>({});

  const answered = Object.keys(answers).length;
  const complete = answered === QUESTIONS.length;

  let winner: ArchetypeId = "builder";
  const counts: Record<ArchetypeId, number> = { builder: 0, strategist: 0, teacher: 0, connector: 0 };
  Object.values(answers).forEach((id) => {
    counts[id] += 1;
  });
  if (complete) {
    winner = (Object.keys(counts) as ArchetypeId[]).sort((a, b) => counts[b] - counts[a])[0];
  }
  const result = ARCHETYPES[winner];

  return (
    <section className="page band">
      <h1>Leadership archetype quiz</h1>
      <p className="lead">
        Five quick questions to discover the strengths you naturally bring to your work — and how to sound like yourself on LinkedIn.
      </p>

      <div className="meter tall gap-top">
        <i style={{ width: `${(answered / QUESTIONS.length) * 100}%` }} />
      </div>
      <p className="note gap-top">{answered} of {QUESTIONS.length} answered</p>

      <div className="quiz-stack gap-top">
        {QUESTIONS.map((item, qIndex) => (
          <fieldset key={item.q} className="quiz-card">
            <legend>
              <span className="note">Question {qIndex + 1}</span>
              <h3>{item.q}</h3>
            </legend>
            <div className="quiz-options">
              {item.options.map(([label, id]) => {
                const selected = answers[qIndex] === id;
                return (
                  <button
                    key={label}
                    type="button"
                    className={selected ? "quiz-opt on" : "quiz-opt"}
                    aria-pressed={selected}
                    onClick={() => setAnswers((cur) => ({ ...cur, [qIndex]: id }))}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      {complete && (
        <div className="panel-accent gap-top-lg">
          <div className="row spread">
            <div>
              <span className="tag">Your archetype</span>
              <h2>{result.name}</h2>
            </div>
            <CopyButton
              text={`My LinkedIn archetype: ${result.name}\n${result.tagline}\nHeadline idea: ${result.headlineFormula}`}
              label="Copy result"
            />
          </div>
          <p className="lead-sm gap-top">{result.tagline}</p>

          <div className="two-col gap-top">
            <div>
              <h3>Core strengths</h3>
              <ul className="plain-list">
                {result.strengths.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
            <div>
              <h3>Formats that fit you best</h3>
              <ul className="plain-list">
                {result.formats.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </div>
          </div>

          <div className="panel-soft gap-top">
            <b>Suggested headline structure</b>
            <p className="gap-top">{result.headlineFormula}</p>
            <div className="row gap-top">
              <Link className="btn" href="/generate/headlines">Draft your headline</Link>
              <Link className="btn line" href="/generate/post">Write a post</Link>
              <button type="button" className="btn line" onClick={() => setAnswers({})}>
                Retake quiz
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

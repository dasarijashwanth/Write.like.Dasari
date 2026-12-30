"use client";
import { useRouter } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { sendToStudio, useStored } from "@/lib/useStored";

interface CheckResult {
  title: string;
  passed: boolean;
  tip: string;
}

const SAMPLE = `We’re hiring a Senior Product Designer (Remote, US/EU).

You’ll own our core workflow editor used by 4,000+ teams and partner directly with our founding engineers.

What you’ll actually do:
→ Turn messy customer interviews into simple flows
→ Maintain a lightweight design system
→ Ship small improvements every week

Must-haves:
• 4+ years designing B2B web products
• Strong Figma and systems thinking

Compensation: $145k to $170k + meaningful equity.

Interested? Comment "design" or DM me your portfolio. No cover letter needed.`;

function auditPost(text: string): CheckResult[] {
  const trimmed = text.trim();
  const lines = trimmed.split("\n").map((l) => l.trim()).filter(Boolean);
  const firstLine = lines[0] ?? "";
  const lower = trimmed.toLowerCase();

  return [
    {
      title: "Clear opening hook & role title",
      passed: firstLine.length >= 20 && firstLine.length <= 140 && /(hiring|looking for|seeking|join|role|opening|engineer|designer|manager|lead|developer|analyst|marketer|sales)/i.test(firstLine),
      tip: "Put the role title and one crisp reason to care inside the first line (under 140 characters).",
    },
    {
      title: "Impact or 'why join' context",
      passed: /(own|build|shape|lead|impact|mission|grow|partner|used by|help|solve|customers|users|team of|founding)/i.test(lower),
      tip: "Explain what the person will actually own and why the work matters beyond a task list.",
    },
    {
      title: "Focused, realistic requirements",
      passed: /(must[- ]have|what you’ll|what you'll|you bring|experience|years|skills|looking for)/i.test(lower) && lines.length >= 4,
      tip: "Separate 2 to 4 real must-haves from nice-to-haves so strong candidates don't self-select out.",
    },
    {
      title: "Compensation transparency",
      passed: /(\$|€|£|₹|\b\d{2,3}\s?k\b|salary|comp|compensation|pay range|equity|bonus|ote)/i.test(lower),
      tip: "Include a realistic salary range (and equity/bonus if applicable). It boosts both quality and trust.",
    },
    {
      title: "Location & work mode",
      passed: /(remote|hybrid|on[- ]?site|in[- ]?office|timezone|us|eu|uk|india|nyc|sf|london|berlin|anywhere|global)/i.test(lower),
      tip: "State clearly whether the role is remote, hybrid, or on-site, plus timezone or city expectations.",
    },
    {
      title: "Low-friction application CTA",
      passed: /(dm|comment|apply|link|email|send|reach out|portfolio|intro|no cover letter|tag someone)/i.test(lower),
      tip: "End with one clear next step (link in comments, quick DM, or one-line reply) instead of making people hunt.",
    },
    {
      title: "Scannable formatting & length",
      passed: trimmed.length >= 250 && trimmed.length <= 2200 && lines.length >= 5 && (/[•→\-*]/.test(trimmed) || lines.some((l) => l.length < 70)),
      tip: "Use short paragraphs and bullet/arrow lists. Aim for 300 to 1,800 characters so busy readers finish it.",
    },
  ];
}

export function HiringAudit() {
  const router = useRouter();
  const [text, setText] = useStored("wld-hiring", SAMPLE);
  const checks = auditPost(text);
  const score = checks.filter((c) => c.passed).length;

  function openInStudio() {
    sendToStudio(text);
    router.push("/studio");
  }

  const report = `Hiring Post Audit: ${score}/7\n${checks
    .map((c) => `${c.passed ? "✓" : "✗"} ${c.title}${c.passed ? "" : `: ${c.tip}`}`)
    .join("\n")}`;

  return (
    <section className="page gen">
      <div className="gen-form">
        <h1>Hiring post audit</h1>
        <p>Paste your LinkedIn job post and score it across 7 practical elements that encourage strong candidates to apply.</p>
        <div className="stack">
          <label>
            Your hiring post
            <textarea
              rows={11}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Paste your draft hiring post here…"
            />
          </label>
          <div className="row">
            <button type="button" className="btn line" onClick={() => setText(SAMPLE)}>
              Load sample
            </button>
            <button type="button" className="btn" onClick={openInStudio}>
              Polish in studio
            </button>
          </div>
        </div>
      </div>

      <div>
        <div className="row spread">
          <h2>Score: {score} / 7</h2>
          <CopyButton text={report} label="Copy audit" />
        </div>
        <div className={score < 4 ? "meter tall gap-top over" : "meter tall gap-top"}>
          <i style={{ width: `${(score / 7) * 100}%` }} />
        </div>
        <p className="note gap-top">
          {score === 7
            ? "Strong hiring post. Double-check the link and any salary band before posting."
            : score >= 5
              ? "Solid foundation. Tightening the missing items below should lift relevant replies."
              : "Missing several key signals candidates look for before applying."}
        </p>

        <ul className="audit-list">
          {checks.map((item) => (
            <li key={item.title} className={item.passed ? "pass" : "miss"}>
              <span className="audit-badge" aria-hidden="true">
                {item.passed ? "✓" : "!"}
              </span>
              <div>
                <b>{item.title}</b>
                <p className="note">{item.passed ? "Detected in your draft." : item.tip}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

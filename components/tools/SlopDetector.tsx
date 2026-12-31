"use client";
import { useRouter } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { analyzeSlop, quickHumanize } from "@/lib/slopDetector";
import { sendToStudio, useStored } from "@/lib/useStored";

const SLOP_SAMPLE = `In today's fast-paced world, let's dive in to a game-changer that will elevate your workflow \u2014 it's not just about working harder, it's about unlocking seamless synergy. 🚀🔥✨

Here's the thing: most people don't realize how transformative it is to leverage robust frameworks \u2014 let that sink in.

At the end of the day, moving forward means we need to double down on holistic strategies and empower teams to supercharge results. Read that again. 💡👇

Agree? Thoughts?

#AI #Leadership #Synergy #Growth #Mindset #Innovation #Productivity`;

const HUMAN_SAMPLE = `We cut our Monday status meeting from 60 minutes to 20.

Nobody read the old update docs. I checked the view counts.

Now everyone writes three short lines on Friday: what shipped, what is stuck, and what they need help with.

On Monday we read in silence for five minutes, then only talk about blockers.

What meeting would your team happily drop tomorrow?

#Teamwork #Meetings #Leadership`;

export function SlopDetector() {
  const router = useRouter();
  const [text, setText] = useStored("wld-slop-text", SLOP_SAMPLE);
  const report = analyzeSlop(text);

  function cleanDraft() {
    setText(quickHumanize(text));
  }

  function openInStudio() {
    sendToStudio(text);
    router.push("/studio");
  }

  return (
    <div className="page">
      <section className="gen">
        <div className="gen-form">
          <h1>AI slop detector</h1>
          <p>
            Paste any LinkedIn draft to spot em dashes, AI clichés, hype hooks, emoji spam, and flat sentence rhythm. Runs 100% locally with zero API key needed.
          </p>

          <div className="stack">
            <div className="row">
              <button type="button" className="btn line mini-btn" onClick={() => setText(SLOP_SAMPLE)}>
                Try AI slop sample
              </button>
              <button type="button" className="btn line mini-btn" onClick={() => setText(HUMAN_SAMPLE)}>
                Try human sample
              </button>
            </div>

            <label>
              Your draft
              <textarea
                rows={11}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your LinkedIn post here to scan..."
              />
            </label>

            <div className="row">
              <button type="button" className="btn" onClick={cleanDraft}>
                Quick clean dashes &amp; watermarks
              </button>
              <CopyButton text={text} label="Copy draft" linkedInSpacing />
              <button type="button" className="btn line" onClick={openInStudio}>
                Open in Studio
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="row spread">
            <h2>{report.verdict}</h2>
            <span className={report.slopScore <= 38 ? "tag" : "ai-pill req"} style={{ margin: 0 }}>
              Human {report.humanScore}/100
            </span>
          </div>
          <p className="note gap-top">{report.summary}</p>

          <div className="stat-grid gap-top">
            <div className={report.slopScore > 38 ? "stat-card accent" : "stat-card"}>
              <span>Slop score</span>
              <strong>{report.slopScore} / 100</strong>
              <small>Lower is more human</small>
            </div>
            <div className="stat-card">
              <span>Signals flagged</span>
              <strong>{report.findings.length}</strong>
              <small>{report.findings.length === 0 ? "Clean draft" : "Worth revising"}</small>
            </div>
            <div className="stat-card">
              <span>Sentence rhythm</span>
              <strong>{report.avgSentenceWords}w</strong>
              <small>Spread ±{report.rhythmSpread}</small>
            </div>
          </div>

          <div className={report.slopScore > 50 ? "meter tall gap-top over" : "meter tall gap-top"}>
            <i style={{ width: `${report.humanScore}%` }} />
          </div>

          {report.findings.length === 0 ? (
            <div className="panel-soft gap-top">
              <h3>No obvious AI fingerprints found</h3>
              <p className="note gap-top">
                Your phrasing reads naturally. Before posting, double-check that your first line is specific and every number is real.
              </p>
            </div>
          ) : (
            <ul className="audit-list gap-top">
              {report.findings.map((item) => (
                <li key={item.id} className="miss">
                  <span className="audit-badge" aria-hidden="true">!</span>
                  <div>
                    <div className="row spread">
                      <b>{item.label}</b>
                      <span className="note">+{item.points} slop</span>
                    </div>
                    <div className="pill-row" style={{ marginTop: "8px" }}>
                      {item.matches.map((m) => (
                        <span key={m} className="slop-chip">{m}</span>
                      ))}
                    </div>
                    <p className="note gap-top">{item.advice}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="band faq">
        <h2>How the AI slop detector works</h2>
        <details open>
          <summary>Does this use AI or send my draft to a server?</summary>
          <p>No. Every check runs locally in your browser using pattern matching and sentence-length statistics. Nothing is uploaded and no API key is needed.</p>
        </details>
        <details>
          <summary>What makes a LinkedIn post feel written by AI?</summary>
          <p>Repeated em dashes, buzzwords like delve or leverage, hollow openers like here is the thing, uniform sentence lengths, and clusters of rocket or fire emojis.</p>
        </details>
      </section>
    </div>
  );
}

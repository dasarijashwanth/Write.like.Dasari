"use client";
import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";

const BENCHMARKS = [
  { label: "Below average", max: 1.5, color: "#d98a6a" },
  { label: "Solid", max: 3.0, color: "#f4b942" },
  { label: "Strong", max: 5.5, color: "#a83e55" },
  { label: "Top tier", max: 10, color: "#3b2420" },
];

export function EngagementCalc() {
  const [impressions, setImpressions] = useState("4200");
  const [reactions, setReactions] = useState("118");
  const [comments, setComments] = useState("24");
  const [reposts, setReposts] = useState("11");
  const [saves, setSaves] = useState("19");

  const imp = Math.max(0, Number(impressions) || 0);
  const rx = Math.max(0, Number(reactions) || 0);
  const cm = Math.max(0, Number(comments) || 0);
  const rp = Math.max(0, Number(reposts) || 0);
  const sv = Math.max(0, Number(saves) || 0);

  const publicTotal = rx + cm + rp;
  const fullTotal = publicTotal + sv;
  const rate = imp > 0 ? (publicTotal / imp) * 100 : 0;
  const fullRate = imp > 0 ? (fullTotal / imp) * 100 : 0;
  const commentRatio = rx > 0 ? (cm / rx) * 100 : 0;

  const tier =
    rate >= 5.5
      ? { name: "Top tier", detail: "Well above typical organic reach benchmarks. Study the hook and topic." }
      : rate >= 3.0
        ? { name: "Strong", detail: "Clear resonance. Worth turning into a follow-up post or carousel." }
        : rate >= 1.5
          ? { name: "Solid", detail: "In a healthy range for most personal profiles." }
          : { name: "Below average", detail: "Try a tighter first line, clearer takeaway, or an easier closing question." };

  const summary = `LinkedIn Engagement Rate\nImpressions: ${imp.toLocaleString("en-US")}\nEngagements (reactions + comments + reposts): ${publicTotal.toLocaleString("en-US")}\nEngagement rate: ${rate.toFixed(2)}% (${tier.name})\nIncluding saves/clicks: ${fullRate.toFixed(2)}%`;

  return (
    <section className="page gen">
      <div className="gen-form">
        <h1>Engagement rate calculator</h1>
        <p>Enter your post stats to calculate your engagement rate and see how it compares to organic LinkedIn benchmarks.</p>
        <div className="stack">
          <label>
            Impressions
            <input type="number" min="0" value={impressions} onChange={(e) => setImpressions(e.target.value)} />
          </label>
          <div className="two-col">
            <label>
              Reactions
              <input type="number" min="0" value={reactions} onChange={(e) => setReactions(e.target.value)} />
            </label>
            <label>
              Comments
              <input type="number" min="0" value={comments} onChange={(e) => setComments(e.target.value)} />
            </label>
            <label>
              Reposts
              <input type="number" min="0" value={reposts} onChange={(e) => setReposts(e.target.value)} />
            </label>
            <label>
              Saves / clicks (optional)
              <input type="number" min="0" value={saves} onChange={(e) => setSaves(e.target.value)} />
            </label>
          </div>
        </div>
      </div>

      <div>
        <div className="row spread">
          <h2>Your rate</h2>
          <CopyButton text={summary} label="Copy summary" />
        </div>

        <div className="stat-grid gap-top">
          <div className="stat-card accent">
            <span>Engagement rate</span>
            <strong>{rate.toFixed(2)}%</strong>
            <small>{tier.name}</small>
          </div>
          <div className="stat-card">
            <span>With saves / clicks</span>
            <strong>{fullRate.toFixed(2)}%</strong>
            <small>{fullTotal.toLocaleString("en-US")} total actions</small>
          </div>
          <div className="stat-card">
            <span>Comment / reaction</span>
            <strong>{commentRatio.toFixed(0)}%</strong>
            <small>Conversation depth</small>
          </div>
        </div>

        <div className="panel-soft gap-top">
          <h3>Benchmark position</h3>
          <p className="note gap-top">{tier.detail}</p>
          <div className="bench-bar">
            {BENCHMARKS.map((b) => (
              <div key={b.label} style={{ background: b.color }}>
                <span>{b.label}</span>
              </div>
            ))}
            <i
              className="bench-pin"
              style={{ left: `${Math.min(98, Math.max(2, (rate / 8) * 100))}%` }}
              title={`${rate.toFixed(2)}%`}
            />
          </div>
          <div className="row spread note">
            <span>0%</span>
            <span>1.5%</span>
            <span>3.0%</span>
            <span>5.5%+</span>
          </div>
          <p className="note gap-top">
            Formula: (reactions + comments + reposts) ÷ impressions × 100. Ranges are illustrative organic benchmarks and vary by niche and format.
          </p>
        </div>
      </div>
    </section>
  );
}

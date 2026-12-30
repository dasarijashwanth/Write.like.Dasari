"use client";
import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";

type TierId = "micro" | "small" | "mid" | "large" | "enterprise";

const TIERS: Record<TierId, { label: string; erBench: number; reachBench: number; ctrBench: number }> = {
  micro: { label: "Under 1,000 followers", erBench: 3.8, reachBench: 32, ctrBench: 1.4 },
  small: { label: "1,000 to 10,000 followers", erBench: 2.9, reachBench: 22, ctrBench: 1.1 },
  mid: { label: "10,000 to 50,000 followers", erBench: 2.3, reachBench: 14, ctrBench: 0.9 },
  large: { label: "50,000 to 250,000 followers", erBench: 1.9, reachBench: 9, ctrBench: 0.7 },
  enterprise: { label: "250,000+ followers", erBench: 1.5, reachBench: 5, ctrBench: 0.5 },
};

function compareLabel(actual: number, bench: number): { text: string; ok: boolean } {
  if (bench <= 0) return { text: "n/a", ok: true };
  const diff = ((actual - bench) / bench) * 100;
  return {
    text: `${diff >= 0 ? "+" : ""}${diff.toFixed(0)}% vs tier avg (${bench}%)`,
    ok: diff >= 0,
  };
}

export function CompanyBenchmark() {
  const [tier, setTier] = useState<TierId>("small");
  const [followers, setFollowers] = useState("4500");
  const [impressions, setImpressions] = useState("1200");
  const [reactions, setReactions] = useState("34");
  const [comments, setComments] = useState("6");
  const [reposts, setReposts] = useState("4");
  const [clicks, setClicks] = useState("18");

  const fol = Math.max(1, Number(followers) || 1);
  const imp = Math.max(0, Number(impressions) || 0);
  const totalEng = Math.max(0, Number(reactions) || 0) + Math.max(0, Number(comments) || 0) + Math.max(0, Number(reposts) || 0);
  const cl = Math.max(0, Number(clicks) || 0);

  const er = imp > 0 ? (totalEng / imp) * 100 : 0;
  const ctr = imp > 0 ? (cl / imp) * 100 : 0;
  const reachRate = (imp / fol) * 100;

  const bench = TIERS[tier];
  const erCmp = compareLabel(er, bench.erBench);
  const reachCmp = compareLabel(reachRate, bench.reachBench);
  const ctrCmp = compareLabel(ctr, bench.ctrBench);

  const summary = `Company Page Benchmark (${bench.label})\nEngagement rate: ${er.toFixed(2)}% (${erCmp.text})\nFollower reach rate: ${reachRate.toFixed(1)}% (${reachCmp.text})\nClick-through rate: ${ctr.toFixed(2)}% (${ctrCmp.text})`;

  return (
    <section className="page gen">
      <div className="gen-form">
        <h1>Company page benchmark</h1>
        <p>Compare an organic company page post against illustrative benchmarks for pages of a similar follower size.</p>
        <div className="stack">
          <label>
            Follower tier
            <select value={tier} onChange={(e) => setTier(e.target.value as TierId)}>
              {Object.entries(TIERS).map(([id, item]) => (
                <option key={id} value={id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <div className="two-col">
            <label>
              Followers
              <input type="number" min="1" value={followers} onChange={(e) => setFollowers(e.target.value)} />
            </label>
            <label>
              Impressions
              <input type="number" min="0" value={impressions} onChange={(e) => setImpressions(e.target.value)} />
            </label>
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
              Clicks
              <input type="number" min="0" value={clicks} onChange={(e) => setClicks(e.target.value)} />
            </label>
          </div>
        </div>
      </div>

      <div>
        <div className="row spread">
          <h2>Page comparison</h2>
          <CopyButton text={summary} label="Copy report" />
        </div>

        <div className="stat-grid gap-top">
          <div className="stat-card accent">
            <span>Engagement rate</span>
            <strong>{er.toFixed(2)}%</strong>
            <small>{erCmp.text}</small>
          </div>
          <div className="stat-card">
            <span>Reach rate</span>
            <strong>{reachRate.toFixed(1)}%</strong>
            <small>{reachCmp.text}</small>
          </div>
          <div className="stat-card">
            <span>Click-through rate</span>
            <strong>{ctr.toFixed(2)}%</strong>
            <small>{ctrCmp.text}</small>
          </div>
        </div>

        <div className="panel-soft gap-top">
          <h3>Quick takeaways</h3>
          <ul className="audit-list compact">
            <li className={erCmp.ok ? "pass" : "miss"}>
              <span className="audit-badge">{erCmp.ok ? "✓" : "!"}</span>
              <div>
                <b>Engagement vs similar pages</b>
                <p className="note">
                  {erCmp.ok
                    ? "Your post is beating the typical engagement rate for your tier."
                    : "Lead with employee voices, native carousels, or concrete customer stories instead of link drops."}
                </p>
              </div>
            </li>
            <li className={reachCmp.ok ? "pass" : "miss"}>
              <span className="audit-badge">{reachCmp.ok ? "✓" : "!"}</span>
              <div>
                <b>Organic reach relative to followers</b>
                <p className="note">
                  {reachCmp.ok
                    ? "Healthy reach. Encouraging early employee comments can extend it further."
                    : "Company pages naturally reach a smaller share of followers. Resharing from a founder or team account usually multiplies reach."}
                </p>
              </div>
            </li>
            <li className={ctrCmp.ok ? "pass" : "miss"}>
              <span className="audit-badge">{ctrCmp.ok ? "✓" : "!"}</span>
              <div>
                <b>Click-through rate</b>
                <p className="note">
                  {ctrCmp.ok
                    ? "Readers are acting on the CTA."
                    : "Make the benefit of clicking explicit in one sentence, and remove competing links."}
                </p>
              </div>
            </li>
          </ul>
          <p className="note gap-top">Benchmarks are directional organic estimates for comparison only.</p>
        </div>
      </div>
    </section>
  );
}

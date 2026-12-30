"use client";
import { useEffect, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { ShareLinkButton } from "@/components/ShareLinkButton";
import { useStored } from "@/lib/useStored";

type AccountMode = "personal" | "company";
type FollowerBand = "0-2k" | "2k-20k" | "20k-50k" | "50k-100k" | "100k+";

interface SavedPost {
  id: string;
  label: string;
  impressions: number;
  rate: number;
  actions: number;
}

const FOLLOWER_MEDIANS: Record<FollowerBand, { label: string; median: number; note: string }> = {
  "0-2k": { label: "Under 2,000 followers", median: 2.7, note: "Smaller tight-knit networks tend to produce higher percentage rates." },
  "2k-20k": { label: "2,000 to 20,000 followers", median: 2.5, note: "Rates typically stay steady here when you post consistently." },
  "20k-50k": { label: "20,000 to 50,000 followers", median: 2.1, note: "Posts increasingly reach second-degree connections outside your core circle." },
  "50k-100k": { label: "50,000 to 100,000 followers", median: 1.8, note: "Lower percentage often still equals far more total engagements." },
  "100k+": { label: "100,000+ followers", median: 1.5, note: "Broad organic reach naturally compresses percentage rates." },
};

function reachTier(impressions: number) {
  if (impressions >= 15600) {
    return { name: "Broad / viral reach (15.6k+)", median: 0.9, strong: 1.5, hint: "High reach brings distant readers, so a lower % is normal at this scale." };
  }
  if (impressions >= 2800) {
    return { name: "High reach (2.8k to 15.6k)", median: 1.7, strong: 2.6, hint: "Solid distribution beyond your immediate network." };
  }
  return { name: "Typical reach (under 2.8k)", median: 2.8, strong: 3.6, hint: "Mostly close connections. Strong hooks push this past 3.5%." };
}

const BENCHMARKS = [
  { label: "Below avg", color: "#d98a6a" },
  { label: "Typical", color: "#f4b942" },
  { label: "Strong", color: "#a83e55" },
  { label: "Standout", color: "#3b2420" },
];

export function EngagementCalc() {
  const [account, setAccount] = useState<AccountMode>("personal");
  const [band, setBand] = useState<FollowerBand>("2k-20k");
  const [postLabel, setPostLabel] = useState("Monday meeting post");
  const [followers, setFollowers] = useState("5000");
  const [impressions, setImpressions] = useState("4200");
  const [reactions, setReactions] = useState("118");
  const [comments, setComments] = useState("24");
  const [reposts, setReposts] = useState("11");
  const [clicks, setClicks] = useState("19");
  const [history, setHistory] = useStored<SavedPost[]>("wld-er-history", []);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const acc = p.get("account");
    const b = p.get("band");
    if (acc === "personal" || acc === "company") setAccount(acc);
    if (b && b in FOLLOWER_MEDIANS) setBand(b as FollowerBand);
    if (p.get("fol")) setFollowers(p.get("fol")!);
    if (p.get("imp")) setImpressions(p.get("imp")!);
    if (p.get("rx")) setReactions(p.get("rx")!);
    if (p.get("cm")) setComments(p.get("cm")!);
    if (p.get("rp")) setReposts(p.get("rp")!);
    if (p.get("cl")) setClicks(p.get("cl")!);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const p = new URLSearchParams({ account, band, fol: followers, imp: impressions, rx: reactions, cm: comments, rp: reposts, cl: clicks });
    window.history.replaceState(null, "", `?${p.toString()}`);
  }, [account, band, followers, impressions, reactions, comments, reposts, clicks, hydrated]);

  const fol = Math.max(1, Number(followers) || 1);
  const imp = Math.max(0, Number(impressions) || 0);
  const rx = Math.max(0, Number(reactions) || 0);
  const cm = Math.max(0, Number(comments) || 0);
  const rp = Math.max(0, Number(reposts) || 0);
  const cl = Math.max(0, Number(clicks) || 0);

  const publicTotal = rx + cm + rp;
  const fullTotal = publicTotal + cl;
  const rate = imp > 0 ? (publicTotal / imp) * 100 : 0;
  const fullRate = imp > 0 ? (fullTotal / imp) * 100 : 0;
  const followerRate = (publicTotal / fol) * 100;
  const commentRatio = rx > 0 ? (cm / rx) * 100 : 0;

  const rTier = reachTier(imp);
  const fBench = FOLLOWER_MEDIANS[band];
  const companyAdj = account === "company" ? -0.4 : 0;
  const targetMedian = Math.max(0.5, rTier.median + companyAdj);
  const targetStrong = Math.max(1.0, rTier.strong + companyAdj);

  const verdict =
    rate >= targetStrong * 1.4
      ? { name: "Standout", detail: "Far above typical organic engagement for this reach tier. Study the hook, structure, and timing." }
      : rate >= targetStrong
        ? { name: "Strong", detail: "Clearly resonating with your audience. Consider turning this topic into a carousel or follow-up post." }
        : rate >= targetMedian
          ? { name: "Typical / healthy", detail: "Right in line with organic LinkedIn norms for this reach level." }
          : { name: "Below average", detail: "Try sharpening the first line, cutting filler, or ending with an easier question to answer." };

  const avgHistory =
    history.length > 0 ? history.reduce((sum, item) => sum + item.rate, 0) / history.length : null;

  function savePost() {
    if (imp <= 0) return;
    setHistory((cur) => [
      {
        id: `${Date.now()}`,
        label: postLabel.trim() || "Untitled post",
        impressions: imp,
        rate,
        actions: publicTotal,
      },
      ...cur,
    ].slice(0, 12));
  }

  function removePost(id: string) {
    setHistory((cur) => cur.filter((item) => item.id !== id));
  }

  const pinPct = Math.min(98, Math.max(2, (rate / (targetStrong * 1.8)) * 100));

  const summary = `LinkedIn Engagement Rate (${account === "company" ? "Company page" : "Personal profile"})\nImpressions: ${imp.toLocaleString("en-US")}\nPublic engagements (reactions + comments + reposts): ${publicTotal.toLocaleString("en-US")}\nImpression-based ER: ${rate.toFixed(2)}% (${verdict.name})\nIncluding clicks/saves: ${fullRate.toFixed(2)}%\nFollower-based ER (reference): ${followerRate.toFixed(2)}%\nReach band: ${rTier.name}`;

  return (
    <div className="page">
      <section className="gen">
        <div className="gen-form">
          <h1>Engagement rate calculator</h1>
          <p>Use the impression-based formula (the same basis LinkedIn reports in post analytics) and compare against reach and follower tiers.</p>

          <div className="stack">
            <div className="seg seg-wrap" role="group" aria-label="Account type">
              <button type="button" aria-pressed={account === "personal"} onClick={() => setAccount("personal")}>
                Personal profile
              </button>
              <button type="button" aria-pressed={account === "company"} onClick={() => setAccount("company")}>
                Company page
              </button>
            </div>

            <div className="two-col">
              <label>
                Follower band
                <select value={band} onChange={(e) => setBand(e.target.value as FollowerBand)}>
                  {Object.entries(FOLLOWER_MEDIANS).map(([id, item]) => (
                    <option key={id} value={id}>{item.label}</option>
                  ))}
                </select>
              </label>
              <label>
                Total followers (optional)
                <input type="number" min="1" value={followers} onChange={(e) => setFollowers(e.target.value)} />
              </label>
            </div>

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
                Clicks / saves (optional)
                <input type="number" min="0" value={clicks} onChange={(e) => setClicks(e.target.value)} />
              </label>
            </div>

            <label>
              Post label (to save to log)
              <input value={postLabel} onChange={(e) => setPostLabel(e.target.value)} placeholder="e.g. Tuesday carousel" />
            </label>

            <button type="button" className="btn" onClick={savePost}>
              Save post to log
            </button>
          </div>
        </div>

        <div>
          <div className="row spread">
            <h2>Your results</h2>
            <div className="row">
              <ShareLinkButton />
              <CopyButton text={summary} label="Copy summary" />
            </div>
          </div>

          <div className="stat-grid gap-top">
            <div className="stat-card accent">
              <span>Impression-based ER</span>
              <strong>{rate.toFixed(2)}%</strong>
              <small>{verdict.name}</small>
            </div>
            <div className="stat-card">
              <span>With clicks / saves</span>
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
            <div className="row spread">
              <h3>{rTier.name}</h3>
              <span className="tag">Median ~{targetMedian.toFixed(1)}%</span>
            </div>
            <p className="note gap-top">{verdict.detail} {rTier.hint}</p>

            <div className="bench-bar">
              {BENCHMARKS.map((b) => (
                <div key={b.label} style={{ background: b.color }}>
                  <span>{b.label}</span>
                </div>
              ))}
              <i className="bench-pin" style={{ left: `${pinPct}%` }} title={`${rate.toFixed(2)}%`} />
            </div>
            <div className="row spread note">
              <span>0%</span>
              <span>{targetMedian.toFixed(1)}%</span>
              <span>{targetStrong.toFixed(1)}%</span>
              <span>{(targetStrong * 1.4).toFixed(1)}%+</span>
            </div>
            <p className="note gap-top">
              Follower-based ER (for reference): <b>{followerRate.toFixed(2)}%</b> · {fBench.note}
            </p>
          </div>

          {history.length > 0 && (
            <div className="panel-soft gap-top">
              <div className="row spread">
                <h3>Saved post log ({history.length})</h3>
                {avgHistory !== null && <span className="tag">Avg {avgHistory.toFixed(2)}%</span>}
              </div>
              <div className="er-log gap-top">
                {history.map((item) => (
                  <div key={item.id} className="er-row">
                    <div>
                      <b>{item.label}</b>
                      <small className="note"> · {item.impressions.toLocaleString("en-US")} impr · {item.actions} actions</small>
                    </div>
                    <div className="row">
                      <strong>{item.rate.toFixed(2)}%</strong>
                      <button type="button" className="link-btn" onClick={() => removePost(item.id)}>Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="note gap-top">
            Standard formula: (reactions + comments + reposts) ÷ impressions × 100. Benchmarks are illustrative organic estimates; your data stays in your browser.
          </p>
        </div>
      </section>

      <section className="band faq">
        <h2>Questions about engagement rate</h2>
        <details open>
          <summary>Where do I find reactions, comments, reposts, and impressions?</summary>
          <p>Open any of your own LinkedIn posts and click “View analytics” directly underneath it. LinkedIn displays impressions and public interactions there for recent posts.</p>
        </details>
        <details>
          <summary>Why use impressions instead of followers?</summary>
          <p>Impressions measure how many people who actually saw the post chose to interact. Dividing by total followers can distort performance when reach fluctuates.</p>
        </details>
        <details>
          <summary>Why does my engagement rate drop when a post gets huge reach?</summary>
          <p>Viral posts reach far beyond your close network to colder second- and third-degree readers, which naturally lowers the percentage even when total likes and comments climb sharply.</p>
        </details>
      </section>
    </div>
  );
}

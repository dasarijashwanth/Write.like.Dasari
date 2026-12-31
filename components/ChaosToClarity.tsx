"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toggleStyle } from "@/lib/unicode";

interface Fragment {
  id: string;
  text: string;
  kind: "hook" | "body" | "bullet" | "cta" | "tag";
  /** Scattered starting offsets relative to resting position */
  dx: number;
  dy: number;
  rot: number;
  scale: number;
  /** When this piece finishes locking (0.45..0.92) */
  settleAt: number;
}

const FRAGMENTS: Fragment[] = [
  {
    id: "hook",
    text: toggleStyle("We cut Monday meetings from 60m to 20m.", "bold"),
    kind: "hook",
    dx: -170,
    dy: -120,
    rot: -13,
    scale: 1.08,
    settleAt: 0.52,
  },
  {
    id: "body1",
    text: "Nobody read our old status updates. I checked.",
    kind: "body",
    dx: 165,
    dy: -70,
    rot: 10,
    scale: 0.94,
    settleAt: 0.62,
  },
  {
    id: "b1",
    text: "→ Everyone writes 3 lines on Friday",
    kind: "bullet",
    dx: -190,
    dy: 40,
    rot: -9,
    scale: 0.92,
    settleAt: 0.72,
  },
  {
    id: "b2",
    text: "→ We read silently for 5 minutes",
    kind: "bullet",
    dx: 185,
    dy: 65,
    rot: 12,
    scale: 0.9,
    settleAt: 0.78,
  },
  {
    id: "b3",
    text: "→ We only talk about what is stuck",
    kind: "bullet",
    dx: -135,
    dy: 130,
    rot: -7,
    scale: 0.94,
    settleAt: 0.84,
  },
  {
    id: "cta",
    text: "What meeting would your team not miss?",
    kind: "cta",
    dx: 140,
    dy: 135,
    rot: 8,
    scale: 0.92,
    settleAt: 0.9,
  },
  {
    id: "tags",
    text: "#Leadership  #Productivity  #Teamwork",
    kind: "tag",
    dx: -60,
    dy: 175,
    rot: -6,
    scale: 0.9,
    settleAt: 0.94,
  },
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Interactive scroll-scrubbed storytelling stage:
 * At scroll 0, text fragments float scattered, tilted, and blurred like a messy draft.
 * As you scroll down through the sticky runway, every line straightens and locks
 * into a crisp, publish-ready LinkedIn post.
 */
export function ChaosToClarity() {
  const trackRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [spread, setSpread] = useState(1);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setProgress(1);
      return;
    }

    let raf = 0;
    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      setSpread(window.innerWidth < 680 ? 0.35 : 1);
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = clamp01(-rect.top / scrollable);
      setProgress(raw);
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  function jumpTo(target: number) {
    const el = trackRef.current;
    if (!el) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const top = window.scrollY + el.getBoundingClientRect().top + scrollable * target;
    if (window.__lenis) {
      window.__lenis.scrollTo(top, { duration: 1.0 });
    } else {
      window.scrollTo({ top, behavior: "smooth" });
    }
  }

  const phase =
    progress < 0.3 ? "Messy draft" : progress < 0.8 ? "Organizing your words…" : "Ready to paste";
  const phaseIndex = progress < 0.3 ? 0 : progress < 0.8 ? 1 : 2;
  const pct = Math.round(progress * 100);
  const ready = progress >= 0.86;

  return (
    <section ref={trackRef} className="chaos-track" aria-label="Interactive storytelling: messy draft to finished post">
      <div className="chaos-sticky">
        <div className="chaos-inner">
          <div className="chaos-head">
            <div className="row spread">
              <span className="tag">{phase}</span>
              <span className="chaos-pct">{pct}% structured</span>
            </div>
            <h2>Watch scattered thoughts snap into a clear post</h2>
            <p className="note">
              Keep scrolling and watch every line straighten, align, and lock into place. Or jump to any stage:
            </p>
            <div className="chaos-steps" role="group" aria-label="Jump to story stage">
              <button type="button" className={phaseIndex === 0 ? "on" : ""} onClick={() => jumpTo(0)}>
                1. Messy
              </button>
              <button type="button" className={phaseIndex === 1 ? "on" : ""} onClick={() => jumpTo(0.54)}>
                2. Unscramble
              </button>
              <button type="button" className={phaseIndex === 2 ? "on" : ""} onClick={() => jumpTo(0.98)}>
                3. Ready
              </button>
            </div>
          </div>

          <div className={ready ? "chaos-frame ready" : "chaos-frame"}>
            <div
              className="chaos-author"
              style={{
                opacity: clamp01((progress - 0.55) / 0.3),
                transform: `translateY(${(1 - clamp01((progress - 0.55) / 0.3)) * -12}px)`,
              }}
            >
              <i aria-hidden="true" />
              <div>
                <b>Your name</b>
                <small>Live LinkedIn preview · My style applied</small>
              </div>
              <span className="chaos-ready-dot">✓ Clean</span>
            </div>

            <div className="chaos-lines">
              {FRAGMENTS.map((frag) => {
                // Start unscrambling at 0.04, finish locking at frag.settleAt
                const local = easeOutCubic(clamp01((progress - 0.04) / (frag.settleAt - 0.04)));
                const inv = 1 - local;
                const x = frag.dx * inv * spread;
                const y = frag.dy * inv * (spread < 1 ? 0.55 : 1);
                const r = frag.rot * inv;
                const s = 1 + (frag.scale - 1) * inv;
                const blur = inv * 2.2;
                const op = 0.52 + local * 0.48;

                return (
                  <p
                    key={frag.id}
                    className={`chaos-frag ${frag.kind}${local > 0.96 ? " locked" : ""}`}
                    style={{
                      transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`,
                      opacity: op,
                      filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "none",
                    }}
                  >
                    {frag.text}
                  </p>
                );
              })}
            </div>

            <div className="chaos-foot">
              <div className="meter tall">
                <i style={{ width: `${pct}%` }} />
              </div>
              <div
                className="chaos-cta-row"
                style={{
                  opacity: clamp01((progress - 0.78) / 0.2),
                  transform: `translateY(${(1 - clamp01((progress - 0.78) / 0.2)) * 10}px)`,
                }}
              >
                <span className="note">Hook: 40 chars · 3 arrows · 3 tags</span>
                <Link className="btn" href="/studio">Open in studio →</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

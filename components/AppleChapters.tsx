"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toggleStyle } from "@/lib/unicode";

interface Act {
  id: string;
  num: string;
  eyebrow: string;
  headline: string;
  sub: string;
  ctaLabel: string;
  ctaHref: string;
  cardLabel: string;
  cardTitle: string;
  cardLines: string[];
  accent: string;
}

const ACTS: Act[] = [
  {
    id: "write",
    num: "01",
    eyebrow: "Write",
    headline: "Write less noise.",
    sub: "Turn a rough sentence into a crisp first line that actually stops the LinkedIn scroll.",
    ctaLabel: "Open post generator",
    ctaHref: "/generate/post",
    cardLabel: "Draft → Hook",
    cardTitle: toggleStyle("I stopped sending weekly status emails.", "bold"),
    cardLines: [
      "Opening line: 39 chars · clear & specific",
      "6 hook angles ready to swap",
      "No clichés, no fluff, plain words",
    ],
    accent: "radial-gradient(60% 55% at 72% 46%, #a83e5555 0%, transparent 70%)",
  },
  {
    id: "style",
    num: "02",
    eyebrow: "Style",
    headline: "One style. Every post.",
    sub: "Save your hook format, bullet symbol, sign-off, and hashtags once, then toggle My style on any draft.",
    ctaLabel: "Try the studio",
    ctaHref: "/studio",
    cardLabel: "My style ✓",
    cardTitle: "Signature rules locked in",
    cardLines: [
      "→ Hook line: Bold Unicode",
      "→ Lists: Clean arrow bullets (→)",
      "→ Sign-off & hashtags appended automatically",
    ],
    accent: "radial-gradient(60% 55% at 28% 50%, #ffd86648 0%, transparent 70%)",
  },
  {
    id: "ship",
    num: "03",
    eyebrow: "Package",
    headline: "Built for the feed.",
    sub: "Preview the mobile fold, export 4:5 carousel PDFs, build 1584 × 396 banners, and verify every image locally.",
    ctaLabel: "Explore all 22 tools",
    ctaHref: "/tools",
    cardLabel: "Export ready",
    cardTitle: "1080 × 1350 · 1584 × 396",
    cardLines: [
      "Carousel PDF · mobile-ready typography",
      "Banner PNG · profile-photo safe zone",
      "Image checker · 100% private in browser",
    ],
    accent: "radial-gradient(60% 55% at 55% 42%, #cf567152 0%, transparent 72%)",
  },
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

/**
 * Full-bleed Apple keynote-style pinned scrollytelling showcase.
 * Scrubs continuously across 3 acts as the user scrolls with Lenis.
 */
export function AppleChapters() {
  const trackRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setProgress(0.5);
      return;
    }

    let raf = 0;
    const update = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      setProgress(clamp01(-rect.top / scrollable));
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

  function jumpToAct(index: number) {
    const el = trackRef.current;
    if (!el) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetPct = index === 0 ? 0.08 : index === 1 ? 0.5 : 0.92;
    const top = window.scrollY + el.getBoundingClientRect().top + scrollable * targetPct;
    if (window.__lenis) {
      window.__lenis.scrollTo(top, { duration: 1.0 });
    } else {
      window.scrollTo({ top, behavior: "smooth" });
    }
  }

  const activeIdx = progress < 0.34 ? 0 : progress < 0.67 ? 1 : 2;
  const activeAct = ACTS[activeIdx];
  // Local act progress for subtle perspective tilt & scale
  const bandStart = activeIdx === 0 ? 0 : activeIdx === 1 ? 0.34 : 0.67;
  const bandLen = activeIdx === 0 ? 0.34 : 0.33;
  const local = clamp01((progress - bandStart) / bandLen);
  const tilt = (0.5 - local) * 8; // gentle -4deg .. +4deg keynote settle
  const deviceScale = 0.96 + Math.sin(local * Math.PI) * 0.04;

  return (
    <section ref={trackRef} className="apple-track" aria-label="Product keynote showcase">
      <div className="apple-pin">
        <div className="apple-glow" style={{ background: activeAct.accent }} aria-hidden="true" />

        <div className="apple-content">
          <div className="apple-copy">
            {ACTS.map((act, i) => {
              const isCurrent = i === activeIdx;
              return (
                <div
                  key={act.id}
                  className={isCurrent ? "apple-act on" : i < activeIdx ? "apple-act past" : "apple-act next"}
                  aria-hidden={!isCurrent}
                >
                  <span className="apple-eyebrow">{act.num} · {act.eyebrow}</span>
                  <h2>{act.headline}</h2>
                  <p>{act.sub}</p>
                  <Link className="btn hi" href={act.ctaHref} tabIndex={isCurrent ? 0 : -1}>
                    {act.ctaLabel} →
                  </Link>
                </div>
              );
            })}
          </div>

          <div
            className="apple-stage"
            style={{
              transform: `perspective(1200px) rotateY(${tilt.toFixed(2)}deg) scale(${deviceScale.toFixed(3)})`,
            }}
          >
            <div className="apple-card" key={activeAct.id}>
              <div className="row spread">
                <span className="apple-pill">{activeAct.cardLabel}</span>
                <span className="apple-step">{activeAct.num} / 03</span>
              </div>
              <h3>{activeAct.cardTitle}</h3>
              <div className="apple-lines">
                {activeAct.cardLines.map((line, i) => (
                  <p key={line} style={{ animationDelay: `${i * 80}ms` }}>
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="apple-nav" role="tablist" aria-label="Keynote chapters">
          {ACTS.map((act, i) => (
            <button
              key={act.id}
              type="button"
              role="tab"
              aria-selected={i === activeIdx}
              className={i === activeIdx ? "on" : ""}
              onClick={() => jumpToAct(i)}
            >
              <span>{act.num}</span>
              <b>{act.eyebrow}</b>
            </button>
          ))}
          <div className="apple-progress-line" aria-hidden="true">
            <i style={{ transform: `scaleX(${progress.toFixed(3)})` }} />
          </div>
        </div>
      </div>
    </section>
  );
}

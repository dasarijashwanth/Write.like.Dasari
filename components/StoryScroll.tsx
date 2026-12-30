"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toggleStyle } from "@/lib/unicode";

interface Chapter {
  step: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  previewTag: string;
  previewTitle: string;
  previewLines: string[];
  badge: string;
}

const CHAPTERS: Chapter[] = [
  {
    step: "01",
    title: "Start from one clear idea",
    body: "Capture a raw thought or topic in seconds. Generate six hooks or a plain first draft without fighting a blank page.",
    href: "/generate/post",
    cta: "Try post generator",
    previewTag: "Draft",
    previewTitle: "Rough thought",
    previewLines: [
      "We cut our Monday status meeting from 60 minutes down to 20.",
      "Everyone writes 3 lines on Friday.",
      "On Monday we read in silence and only talk about blockers.",
    ],
    badge: "3 lines · plain draft",
  },
  {
    step: "02",
    title: "Shape it with your signature style",
    body: "Apply bold openings, clean arrow lists, and your saved My style sign-off with a single checkbox — no manual copy-pasting.",
    href: "/studio",
    cta: "Open the studio",
    previewTag: "Format",
    previewTitle: toggleStyle("Our Monday meeting went from 60m to 20m.", "bold"),
    previewLines: [
      "→ Everyone writes 3 lines on Friday",
      "→ Read silently for 5 minutes",
      "→ Talk only about what is stuck",
    ],
    badge: "Use My style ✓",
  },
  {
    step: "03",
    title: "Check the fold before you post",
    body: "Switch between desktop and phone preview to see where LinkedIn cuts your post off, and catch readability issues early.",
    href: "/counter",
    cta: "Check character limits",
    previewTag: "Preview",
    previewTitle: "Mobile fold check",
    previewLines: [
      "Opening line: 41 chars (short & clear)",
      "Paragraphs: phone friendly",
      "Styled text: 14% (accessible)",
    ],
    badge: "Ready to paste",
  },
  {
    step: "04",
    title: "Package into slides & banners",
    body: "Turn your best idea into a swipeable 4:5 PDF carousel, pair it with a crisp 1584 × 396 banner, and verify every image dimension.",
    href: "/carousel",
    cta: "Open carousel maker",
    previewTag: "Package",
    previewTitle: "Slide 1 of 6 · 4:5 PDF",
    previewLines: [
      "Cut your Monday meeting in half",
      "3 habits any team can try this week →",
      "1080 × 1350 export · sharp on mobile",
    ],
    badge: "PDF + PNG ready",
  },
];

export function StoryScroll() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = Number((entry.target as HTMLElement).dataset.chapter);
            if (!Number.isNaN(index)) setActive(index);
          }
        }
      },
      { rootMargin: "-35% 0px -35% 0px", threshold: 0.01 },
    );

    refs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const current = CHAPTERS[active];

  return (
    <section className="band story-band" aria-label="How WriteLikeDasari works">
      <div className="story-intro" data-reveal="true">
        <span className="tag">Scroll through the workflow</span>
        <h2>From rough thought to standout post</h2>
      </div>

      <div className="story-grid">
        <div className="story-pin-wrap">
          <div className="story-stage">
            <div className="story-rail" aria-hidden="true">
              {CHAPTERS.map((ch, i) => (
                <button
                  key={ch.step}
                  type="button"
                  className={i === active ? "on" : ""}
                  aria-label={`Jump to step ${ch.step}: ${ch.title}`}
                  onClick={() => refs.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" })}
                >
                  <span>{ch.step}</span>
                </button>
              ))}
            </div>

            <div className="story-card-shell" data-step={active}>
              <div key={current.step} className="story-card">
                <div className="row spread">
                  <span className="tag">{current.previewTag}</span>
                  <span className="note">{current.badge}</span>
                </div>
                <h3>{current.previewTitle}</h3>
                <div className="story-lines">
                  {current.previewLines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <div className="story-meter" aria-hidden="true">
                  <i style={{ width: `${((active + 1) / CHAPTERS.length) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="story-chapters">
          {CHAPTERS.map((ch, i) => (
            <article
              key={ch.step}
              data-chapter={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              className={i === active ? "story-chapter on" : "story-chapter"}
            >
              <span className="story-num">{ch.step}</span>
              <h3>{ch.title}</h3>
              <p>{ch.body}</p>
              <Link className="btn line" href={ch.href}>
                {ch.cta} →
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

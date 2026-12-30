"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const REVEAL_SELECTOR = [
  "[data-reveal]",
  ".tools a",
  ".steps a",
  ".ba > div",
  ".pr > div",
  ".review-card",
  ".review-form",
  ".kit-card",
  ".quiz-card",
  ".industry-card",
  ".audit-list li",
  ".stat-card",
  ".banner-swatch",
  ".plan-card",
  ".cat-head",
  ".faq details",
  ".panel-soft",
].join(", ");

/**
 * Global scroll choreography across every route:
 * - Top scroll progress hairline
 * - Elevated sticky header state
 * - Route-aware IntersectionObserver fallback for browsers without native CSS view() timelines
 */
export function ScrollEffects() {
  const barRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const prefersMotion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    if (!prefersMotion) return;

    const header = document.querySelector("header");
    const onScrollHeader = () => {
      header?.classList.toggle("scrolled", window.scrollY > 16);
    };
    onScrollHeader();
    window.addEventListener("scroll", onScrollHeader, { passive: true });

    const supportsScroll = CSS.supports("animation-timeline", "scroll()");
    const onScrollBar = () => {
      if (!barRef.current) return;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / max));
      barRef.current.style.transform = `scaleX(${pct})`;
    };
    if (!supportsScroll) {
      onScrollBar();
      window.addEventListener("scroll", onScrollBar, { passive: true });
    }

    const supportsView = CSS.supports("(animation-timeline: view()) and (animation-range: entry)");
    let observer: IntersectionObserver | null = null;
    if (!supportsView) {
      const targets = document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR);
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.1 },
      );
      targets.forEach((el) => {
        el.classList.remove("is-in");
        el.classList.add("reveal-fallback");
        observer?.observe(el);
      });
    }

    return () => {
      window.removeEventListener("scroll", onScrollHeader);
      window.removeEventListener("scroll", onScrollBar);
      observer?.disconnect();
    };
  }, [pathname]);

  return <div ref={barRef} className="scroll-progress" aria-hidden="true" />;
}

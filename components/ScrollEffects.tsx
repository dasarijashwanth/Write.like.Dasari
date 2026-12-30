"use client";
import { useEffect, useRef } from "react";

/**
 * Renders the top scroll progress hairline and attaches a lightweight
 * IntersectionObserver fallback for reveal elements on browsers without
 * native CSS Scroll-Driven Animations.
 */
export function ScrollEffects() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersMotion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    if (!prefersMotion) return;

    const header = document.querySelector("header");
    const onScrollHeader = () => {
      header?.classList.toggle("scrolled", window.scrollY > 18);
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
      const targets = document.querySelectorAll<HTMLElement>("[data-reveal], .tools a, .steps a, .ba > div, .review-card");
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.14 },
      );
      targets.forEach((el) => {
        el.classList.add("reveal-fallback");
        observer?.observe(el);
      });
    }

    return () => {
      window.removeEventListener("scroll", onScrollHeader);
      window.removeEventListener("scroll", onScrollBar);
      observer?.disconnect();
    };
  }, []);

  return <div ref={barRef} className="scroll-progress" aria-hidden="true" />;
}

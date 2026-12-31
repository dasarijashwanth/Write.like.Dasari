import Link from "next/link";

const ORBIT_TABS = [
  { label: "Text formatter", sub: "Bold · Italic · Lists", pos: "t1" },
  { label: "Hook generator", sub: "6 opening lines", pos: "t2" },
  { label: "Carousel maker", sub: "4:5 PDF export", pos: "t3" },
  { label: "Banner library", sub: "1584 × 396 PNG", pos: "t4" },
  { label: "Best times", sub: "Peak windows", pos: "t5" },
  { label: "Engagement calc", sub: "Rate & tier", pos: "t6" },
];

/**
 * Scroll-driven convergence centerpiece inspired by healthapp.google:
 * Scattered tool tabs glide inward as you scroll and unite into one workspace card.
 */
export function ConvergeShowcase() {
  return (
    <section className="band converge-band" aria-label="All tools unite into one workspace">
      <div className="converge-head" data-reveal="true">
        <span className="tag">21 tools · 1 workspace</span>
        <h2>Every tab converges into one calm studio</h2>
        <p className="note">Scroll down to watch formatting, planning, visuals, and analytics pull together.</p>
      </div>

      <div className="converge-stage">
        <div className="converge-hub">
          <strong>WriteLikeDasari</strong>
          <span>Write · Format · Preview · Package · Measure</span>
          <Link className="btn hi" href="/tools">Explore all 21 tools →</Link>
        </div>

        {ORBIT_TABS.map((tab) => (
          <div key={tab.label} className={`converge-chip ${tab.pos}`} aria-hidden="true">
            <b>{tab.label}</b>
            <small>{tab.sub}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

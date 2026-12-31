import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Simple monthly pricing for WriteLikeDasari: Free forever, Pro at $9.99/mo, and Team at $19.99/mo.",
};

// Placeholder plans until billing is connected.
const PLANS = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    items: [
      "All 15 browser-only tools (no API key)",
      "Studio formatter, preview & counter",
      "Banner maker, brand assessment & starter kit",
      "Carousels up to 5 slides",
    ],
    cta: "Open the studio",
  },
  {
    name: "Pro",
    price: "$9.99",
    cadence: "/ month",
    items: [
      "All 21 tools including AI generators",
      "Post, hook, headline & About AI",
      "Unlimited carousels and brand themes",
      "Saved drafts & writing voice presets",
    ],
    cta: "Start with Pro",
  },
  {
    name: "Team",
    price: "$19.99",
    cadence: "/ month",
    items: [
      "Everything in Pro for up to 5 seats",
      "Shared brand banners & carousel themes",
      "Team content mix planner & hiring audits",
      "Draft review notes & shared benchmarks",
    ],
    cta: "Try with a team",
  },
];

export default function PricingPage() {
  return (
    <section className="page band">
      <h1>Start free, pay when you post often</h1>
      <p className="note gap-top">Monthly pricing. Payments aren’t connected yet.</p>
      <div className="pr">
        {PLANS.map((plan, i) => (
          <div key={plan.name}>
            <h3>{plan.name}</h3>
            <div className="price-line">
              <strong>{plan.price}</strong>
              <span>{plan.cadence}</span>
            </div>
            <ul>{plan.items.map((item) => <li key={item}>{item}</li>)}</ul>
            <Link className={i === 1 ? "btn hi" : "btn"} href="/studio">{plan.cta}</Link>
          </div>
        ))}
      </div>
    </section>
  );
}

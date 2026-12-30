import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Pricing" };

// Sample plans. Change these, and the note below, before you launch.
const PLANS = [
  { name: "Free", price: "$0", items: ["Studio, preview and counter", "10 AI drafts a month", "Carousels up to 5 slides"], cta: "Open the studio" },
  { name: "Pro", price: "$12", items: ["Unlimited AI drafts", "Unlimited carousels and themes", "Saved drafts and your writing voice"], cta: "Try Pro tools" },
  { name: "Team", price: "$39", items: ["Five seats", "Shared brand themes", "Draft review and comments"], cta: "Try with a team" },
];

export default function PricingPage() {
  return (
    <section className="page band">
      <h1>Start free, pay when you post often</h1>
      <p className="note gap-top">Placeholder plans and prices, per month. Payments aren’t set up yet.</p>
      <div className="pr">
        {PLANS.map((plan, i) => (
          <div key={plan.name}>
            <h3>{plan.name}</h3>
            <strong>{plan.price}</strong>
            <ul>{plan.items.map((item) => <li key={item}>{item}</li>)}</ul>
            <Link className={i === 1 ? "btn hi" : "btn"} href="/studio">{plan.cta}</Link>
          </div>
        ))}
      </div>
    </section>
  );
}

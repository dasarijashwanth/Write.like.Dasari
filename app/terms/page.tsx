import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms",
  description: "Simple terms for using WriteLikeDasari tools, templates, and AI features.",
};

export default function TermsPage() {
  return (
    <section className="page band legal-page">
      <h1>Terms of use</h1>
      <p className="lead">Plain-language rules for using WriteLikeDasari.</p>

      <div className="legal-body">
        <h2>Your content</h2>
        <p>
          You own the posts, headlines, banners, and carousels you create or export here. Always review claims, facts, numbers, and generated drafts before publishing them to LinkedIn or anywhere else.
        </p>

        <h2>Directional tools and benchmarks</h2>
        <p>
          Best-time heatmaps, engagement benchmarks, character limits, and hiring post scores are practical starting guides rather than guarantees of reach, hiring outcomes, or LinkedIn policy changes.
        </p>

        <h2>Acceptable use</h2>
        <p>
          Use these tools only for content you have the right to publish or reuse. Do not use the site to spam, impersonate others, or scrape third-party platforms.
        </p>

        <h2>Independent project</h2>
        <p>
          WriteLikeDasari is not affiliated with, endorsed by, or officially connected with LinkedIn Corporation. Pricing shown for Pro and Team plans is informational until payment processing is enabled.
        </p>

        <div className="row gap-top-lg">
          <Link className="btn line" href="/tools">Back to tools</Link>
          <Link className="link-btn" href="/privacy">Read Privacy</Link>
        </div>
      </div>
    </section>
  );
}

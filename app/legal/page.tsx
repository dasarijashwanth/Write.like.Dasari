import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy & Terms",
  description: "How WriteLikeDasari handles your data locally and the plain-language terms for using the tools.",
};

export default function LegalPage() {
  return (
    <section className="page band legal-page">
      <h1>Privacy &amp; Terms</h1>
      <p className="lead">Plain-language details on how your data stays private and how these tools work.</p>

      <div className="legal-body" id="privacy">
        <h2>Privacy</h2>
        <h3>What stays on your device</h3>
        <p>
          Your drafts, My style preferences, theme choice, starter kit progress, engagement log, and brand assessment answers are stored in your browser’s <code>localStorage</code>. They are not uploaded to a WriteLikeDasari database. Reader reviews you choose to submit are stored publicly in a shared Neon Postgres database (name, optional role, rating, comment, and timestamp only; no email or account required).
        </p>

        <h3>Images and exports</h3>
        <p>
          The Image Size Checker, Background Banner Library, and Carousel Maker process files and render PNG or PDF downloads completely inside your browser. Your images are never sent to a server.
        </p>

        <h3>Optional AI features</h3>
        <p>
          When you explicitly run an AI generation or edit action, only the text you submit for that request is sent to the configured AI API provider (Anthropic) through <code>/api/ai</code> to return your draft. Do not paste confidential or sensitive information into AI prompts.
        </p>

        <h3>LinkedIn access</h3>
        <p>
          WriteLikeDasari does not ask for your LinkedIn password, session cookies, or account login, and does not post automatically to LinkedIn.
        </p>

        <h3>Analytics</h3>
        <p>
          We load Google Tag Manager to understand general site traffic and improve the tools. You can block analytics cookies or scripts at any time using your browser settings or content blockers.
        </p>
      </div>

      <hr className="legal-divider" />

      <div className="legal-body" id="terms">
        <h2>Terms of use</h2>
        <h3>Your content</h3>
        <p>
          You own the posts, headlines, banners, and carousels you create or export here. Always review claims, facts, numbers, and generated drafts before publishing them to LinkedIn or anywhere else.
        </p>

        <h3>Directional tools and benchmarks</h3>
        <p>
          Best-time heatmaps, engagement benchmarks, character limits, and hiring post scores are practical starting guides rather than guarantees of reach, hiring outcomes, or LinkedIn policy changes.
        </p>

        <h3>Acceptable use</h3>
        <p>
          Use these tools only for content you have the right to publish or reuse. Do not use the site to spam, impersonate others, or scrape third-party platforms.
        </p>

        <h3>Independent project</h3>
        <p>
          WriteLikeDasari is not affiliated with, endorsed by, or officially connected with LinkedIn Corporation. Pricing shown for Pro and Team plans is informational until payment processing is enabled.
        </p>

        <div className="row gap-top-lg">
          <Link className="btn line" href="/tools">Back to tools</Link>
        </div>
      </div>
    </section>
  );
}

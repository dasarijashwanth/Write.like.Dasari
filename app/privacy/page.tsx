import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How WriteLikeDasari handles your drafts, images, style settings, and optional AI requests.",
};

export default function PrivacyPage() {
  return (
    <section className="page band legal-page">
      <h1>Privacy</h1>
      <p className="lead">WriteLikeDasari is built to run locally in your browser whenever possible.</p>

      <div className="legal-body">
        <h2>What stays on your device</h2>
        <p>
          Your drafts, My style preferences, theme choice, starter kit progress, engagement log, brand assessment answers, and local reader reviews are stored in your browser’s <code>localStorage</code>. They are not uploaded to a WriteLikeDasari database.
        </p>

        <h2>Images and exports</h2>
        <p>
          The Image Size Checker, Background Banner Library, and Carousel Maker process files and render PNG/PDF downloads completely inside your browser. Your images are never sent to a server.
        </p>

        <h2>Optional AI features</h2>
        <p>
          When you explicitly run an AI generation or edit action, only the text you submit for that request is sent to the configured AI API provider (Anthropic) through <code>/api/ai</code> to return your draft. Do not paste confidential or sensitive information into AI prompts.
        </p>

        <h2>LinkedIn access</h2>
        <p>
          WriteLikeDasari does not ask for your LinkedIn password, session cookies, or account login, and does not post automatically to LinkedIn.
        </p>

        <div className="row gap-top-lg">
          <Link className="btn line" href="/tools">Back to tools</Link>
          <Link className="link-btn" href="/terms">Read Terms</Link>
        </div>
      </div>
    </section>
  );
}

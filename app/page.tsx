import Link from "next/link";
import { AppleChapters } from "@/components/AppleChapters";
import { ChaosToClarity } from "@/components/ChaosToClarity";
import { ConvergeShowcase } from "@/components/ConvergeShowcase";
import { HeroDemo } from "@/components/HeroDemo";
import { Reviews } from "@/components/Reviews";
import { ToolGrid } from "@/components/ToolGrid";
import { toggleStyle } from "@/lib/unicode";

const RIBBON = [
  toggleStyle("bold openings", "bold"),
  toggleStyle("quiet italics", "italic"),
  "→ tidy lists",
  toggleStyle("plain talk", "mono"),
  toggleStyle("a little flourish", "script"),
  "#right #tags",
  "swipeable slides",
];

const STEPS = [
  { href: "/generate/post", title: "Draft", text: "Turn a topic into a post, or start from six hooks.", art: <path d="M50 84l8-26 48-36 16 18-48 38zM98 28l16 18M50 98h92" /> },
  { href: "/studio", title: "Format", text: "Bold, italic, lists and symbols that survive the paste.", art: <path d="M64 28v64h24a17 17 0 0 0 4-33 16 16 0 0 0-6-31zM64 59h26M138 28h-14M118 92h-14M131 28l-20 64" /> },
  { href: "/studio", title: "Preview", text: "Check phone and desktop, including the fold.", art: <><path d="M34 60q66-62 132 0-66 62-132 0z" /><circle cx="100" cy="60" r="16" /></> },
  { href: "/carousel", title: "Package", text: "Make a swipeable carousel and export the PDF.", art: <path d="M74 24h52v72H74zM56 34H42v52h14M144 34h14v52h-14" /> },
];

const BEFORE =
  "We changed how we run Monday meetings. We used to go round the room for an hour. Now everyone writes three lines on Friday, we read them in silence for five minutes, and only talk about what is stuck. Meetings are now twenty minutes long.";
const AFTER = `${toggleStyle("Our Monday meeting went from 60 minutes to 20.", "bold")}

What changed:

→ Everyone writes three lines on Friday
→ We read them in silence for five minutes
→ We only talk about what is stuck`;

const FAQ = [
  ["What is WriteLikeDasari, and do I need to create an account?", "WriteLikeDasari is a workspace of 21 LinkedIn tools for writing, formatting, carousels, banners, hashtags, AI slop detection, video downloads, and analytics. No sign-up or LinkedIn login is required. You copy your finished content and publish it directly on LinkedIn."],
  ["Which tools are free, and what requires Pro?", "All 15 browser-only tools are free without an API key, including Post Studio, the mobile fold preview, Character counter, 20-hashtag generator, AI slop detector with built-in Humanize, Carousel maker, Banner library, Image size checker, Hook swipe library, Best times to post, Engagement calculator, and Download LinkedIn Videos for Free. AI draft and rewrite buttons (Post, Hook, Headline, About, Studio AI, and Carousel AI) are planned under Pro (payments are not connected yet, and self-hosters can run them with their own API key)."],
  ["Is my data private, and do my drafts auto-save?", "Yes. Your drafts, My style signature format, starter kit progress, engagement logs, brand assessment answers, and tool inputs auto-save locally inside your browser storage. Returning in the same browser restores your work without uploading drafts to a database."],
  ["Why do paragraph breaks stay intact when I copy from Post Studio?", "LinkedIn often removes blank lines when you paste plain text. Post Studio inserts invisible spacing characters on copy so your formatting survives the paste, and its counter matches LinkedIn's exact character rules (including styled Unicode letters that count as 2 characters each)."],
  ["Should I use bold and italic Unicode text everywhere in my post?", "No, use it sparingly. Because LinkedIn has no native bold button for posts, styled letters rely on Unicode lookalikes that screen readers and search may not read properly. Style a short hook or key line, keep names, keywords, and hashtags plain, and check the readability warnings in Studio."],
  ["What export sizes and video downloads are supported?", "Carousels export as crisp 4:5 PDF decks ready for LinkedIn document posts, and banners export as 1584 × 396 PNGs with a profile-photo safe zone toggle. Download LinkedIn Videos for Free fetches publicly exposed MP4 metadata from post URLs you have rights to save (with zero login or anti-bot bypass) and includes an offline PNG frame grabber for your own clips."],
  ["Does WriteLikeDasari connect to or post on my LinkedIn account?", "No. WriteLikeDasari never asks for your password, session cookies, or account access, and never posts on your behalf. It is an independent workspace, and benchmark tools like best posting times and engagement tiers are starting guides to compare against your own LinkedIn analytics."],
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map(([name, text]) => ({
    "@type": "Question",
    name,
    acceptedAnswer: {
      "@type": "Answer",
      text,
    },
  })),
};

export default function Home() {
  return (
    <div className="page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />
      <section className="hero band">
        <div>
          <h1>Make your LinkedIn posts worth stopping for</h1>
          <p>Write, format, preview and package a post in one place. Paste a draft, style it, see roughly where the feed cuts it off, then copy it out.</p>
          <div className="row">
            <Link className="btn" href="/studio">Open the studio</Link>
            <Link className="btn line" href="/tools">See all tools</Link>
          </div>
        </div>
        <HeroDemo />
      </section>

      <div className="ribbon" aria-hidden="true">
        <div>
          {[0, 1, 2, 3].flatMap((copy) => RIBBON.map((words) => <span key={`${copy}-${words}`}>{words}</span>))}
        </div>
      </div>

      <AppleChapters />

      <ChaosToClarity />

      <ConvergeShowcase />

      <section className="band" data-reveal="true">
        <h2>From rough idea to ready to paste</h2>
        <div className="steps">
          {STEPS.map((step) => (
            <Link key={step.title} href={step.href}>
              <svg viewBox="0 0 200 120" aria-hidden="true">{step.art}</svg>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="band soft" data-reveal="true">
        <h2>Every tool, one workspace</h2>
        <ToolGrid mode="featured" />
      </section>

      <section className="band" data-reveal="true">
        <h2>Same words, easier to read</h2>
        <div className="ba">
          <div><h3>Pasted as is</h3><div className="post">{BEFORE}</div></div>
          <div><h3>After two minutes in the studio</h3><div className="post">{AFTER}</div></div>
        </div>
        <p className="note gap-top">Sample posts.</p>
      </section>

      <Reviews />

      <section className="band faq" id="faq">
        <h2>Frequently asked questions</h2>
        {FAQ.map(([question, answer], i) => (
          <details key={question} open={i === 0}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>

      <section className="band cta" data-reveal="true">
        <h2>Bring a rough draft</h2>
        <Link className="btn dark" href="/studio">Open the studio</Link>
      </section>
    </div>
  );
}

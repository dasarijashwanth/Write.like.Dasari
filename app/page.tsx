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
  ["How does bold text work in a LinkedIn post?", "LinkedIn has no bold button for posts. The studio swaps your letters for lookalike Unicode characters, so the style travels with the text when you paste."],
  ["Is there a downside to styled letters?", "Yes. Screen readers can misread them and search may not match them. Style a line or two, and keep names, keywords and hashtags plain. The studio warns you when you overdo it."],
  ["Do you post to my account or store my data?", "No. You copy finished posts and paste them yourself, so no LinkedIn login is needed. Tools like the image checker, banner maker, brand assessment, checklists, and drafts run locally in your browser."],
  ["Which tools are free, and do I need an API key?", "All 15 browser-only tools (including the Hashtag generator) are free with no API key. Only AI drafts and rewrites (Post, Hook, Headline, About, Studio AI, and Carousel AI) are Pro features, or run locally when ANTHROPIC_API_KEY is set in .env.local."],
  ["Are the banner and carousel exports the right LinkedIn dimensions?", "Yes. Banners export as 1584 × 396 PNGs with a toggleable profile-photo safe zone. Carousel slides export as crisp 4:5 PDFs designed for mobile swipe reading."],
  ["How accurate are the posting times and benchmark calculators?", "They are directional starting benchmarks based on common organic patterns. Use them as a baseline, then compare against your own LinkedIn analytics over 30 days."],
  ["Does WriteLikeDasari support dark mode?", "Yes. Use the theme button in the header. It opens in light mode by default and saves your choice when you toggle."],
];

export default function Home() {
  return (
    <div className="page">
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
        <h2>Questions</h2>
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

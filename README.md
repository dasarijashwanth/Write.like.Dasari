# WriteLikeDasari

Free, local-first LinkedIn writing, branding, planning, visual, and analytics tools built with **Next.js (App Router)**, **React**, and **TypeScript**.

## Highlights

- **22 free LinkedIn tools** organized into 5 browsable categories with live filter tabs
- **Light & dark mode** icon toggle in the header (respects system preference, saved in `localStorage`, zero-flash startup)
- **My style signature format** — save your hook style, bullet symbol, sign-off, default hashtags, and AI voice note once, then toggle the **Use My style** checkbox in Studio and Generators
- **Apple-style scrollytelling & Lenis smooth scrolling** — inertial scrolling across every page, full-bleed pinned keynote acts, interactive Chaos → Clarity unscrambling draft, converging tool showcase, and scroll-linked card reveals (with `prefers-reduced-motion` support)
- **Live post studio** with Unicode formatting, mobile/desktop fold preview, and readability warnings
- **Privacy-first client tools** — image dimension checks, 1584 × 396 banner PNG export, carousel PDF export, quizzes, checklists, and drafts run right in your browser
- **Reader reviews & FAQ** — honest local feedback box (no fake testimonials) and practical answers on LinkedIn formatting, privacy, dimensions, and AI setup
- **Optional AI drafting** via a single server route (`app/api/ai/route.ts`) using Anthropic's API

## AI (API key) vs No-API-key tools

Filter these directly inside `/tools` using the **AI (API key)** and **No API key** tabs:

- **Requires `ANTHROPIC_API_KEY` for fresh generation (5):** Post generator, Hook generator, Headline generator, About me writer, Hashtag generator *(all ship with built-in example output when no key is set)*.
- **Works offline with optional AI buttons (2):** Text formatter / Studio (optional AI edits), Carousel maker (optional AI 6-slide draft).
- **100% browser-only, no API key needed (15):** Text staircase, Character counter, Industry finder, Background banner library, Leadership archetype quiz, Personal brand assessment, 7-day brand starter kit, Best times to post, Weekly content mix planner, Hiring post audit, Image size checker, Engagement rate calculator, Company page benchmark, Post preview, Video downloader placeholder.

## Pricing (placeholder plans)

- **Free:** `$0` forever
- **Pro:** `$9.99 / month`
- **Team:** `$19.99 / month` (up to 5 seats)

## Included tools (22 total)

### Writing & formatting
| Tool | Route | What it does |
|---|---|---|
| Text formatter | `/studio` | Eight Unicode letter styles, lists, and symbols |
| Post preview | `/studio` | Check the mobile and desktop "see more" fold |
| Text staircase | `/tools/staircase` | Reorder lines into ascending, descending, pyramid, or reverse pyramid shapes |
| Post generator | `/generate/post` | Draft a post from a topic, tone, and length |
| Hook generator | `/generate/hooks` | Generate six opening lines from different angles |
| Hashtag generator | `/generate/hashtags` | Suggest broad, niche, and specific tags |
| Character counter | `/counter` | Compare character counts against every LinkedIn limit side by side |

### Profile & branding
| Tool | Route | What it does |
|---|---|---|
| Headline generator | `/generate/headlines` | Craft profile headlines inside 220 characters |
| About me writer | `/generate/about` | Draft an About section or Company page overview |
| Industry finder | `/tools/industry-finder` | Search curated LinkedIn industries by keyword or sector |
| Background banner library | `/tools/banners` | Customize and download 1584 × 396 LinkedIn banners as PNGs |
| Leadership archetype quiz | `/tools/archetype` | Discover your natural LinkedIn voice and best-fit post formats |
| Personal brand assessment | `/tools/brand-assessment` | Score your brand across 5 pillars and see top fixes |
| 7-day brand starter kit | `/tools/starter-kit` | Interactive persisted checklist to sharpen your profile in a week |

### Strategy & planning
| Tool | Route | What it does |
|---|---|---|
| Best times to post | `/tools/best-times` | Explore weekly posting heatmaps by audience and timezone |
| Weekly content mix planner | `/tools/content-planner` | Turn your goal and time budget into a structured weekly schedule |
| Hiring post audit | `/tools/hiring-audit` | Score a job post across 7 elements that drive applications |

### Visuals & packaging
| Tool | Route | What it does |
|---|---|---|
| Carousel maker | `/carousel` | Edit swipeable slides and export a 4:5 PDF |
| Image size checker | `/tools/image-sizes` | Drop an image or enter dimensions to verify LinkedIn specs |
| Video downloader | `/video` | Placeholder for a future rights-safe downloader |

### Analytics & benchmarks
| Tool | Route | What it does |
|---|---|---|
| Engagement rate calculator | `/tools/engagement` | Calculate post engagement rate against organic benchmarks |
| Company page benchmark | `/tools/company-benchmark` | Compare company page posts by follower tier, reach, and CTR |

## Run locally

Requires **Node.js 20.9+**.

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Everything **except AI generation** works with zero API keys. To enable AI drafts and edits, add your key to `.env.local` and restart the dev server:

```env
ANTHROPIC_API_KEY=your_key_here
ANTHROPIC_MODEL=claude-sonnet-5-6
AI_REQUESTS_PER_HOUR=20
```

## Scripts

```bash
npm run dev        # Start development server
npm run typecheck  # Run TypeScript type checks
npm run build      # Create production build
npm run start      # Serve production build
```

## Project structure

| Path | What it holds |
|---|---|
| `app/` | Next.js App Router pages, `globals.css` (light + dark theme tokens), and `app/api/ai/route.ts` |
| `components/` | Studio, generators, carousel, counter, reviews, theme toggle, shared layout |
| `components/tools/` | Interactive client tools (staircase, banner builder, quiz, assessments, calculators, audits) |
| `lib/tools.ts` | Shared categorized tool catalog powering `/` and `/tools` |
| `lib/generators.ts` | Form schemas and example output for AI generators |
| `lib/prompts.ts` | Server-side AI prompt builders |
| `lib/unicode.ts` | Unicode letter styles and list formatting helpers |
| `lib/slides.ts` | Carousel slide themes and drawing helpers |
| `lib/useStored.ts` | SSR-safe `localStorage` persistence hook |

## Deploy to Vercel

1. Import this GitHub repository in [Vercel](https://vercel.com/).
2. Add `ANTHROPIC_API_KEY` under **Project Settings → Environment Variables** (optional if you only use non-AI tools).
3. Deploy.

## Before launching publicly

- **Reviews storage:** Submitted reader reviews are currently stored in `localStorage` per browser. Connect a shared database (e.g., Postgres, Supabase, or Vercel KV) with moderation before treating them as public site-wide reviews.
- **AI rate limiting:** The per-visitor hourly limit in `app/api/ai/route.ts` is held in memory and resets on serverless cold starts. Use Redis/KV and set a spend limit on your Anthropic account for production traffic.
- **Video downloader:** `/video` is intentionally a placeholder pending server infrastructure and a terms review.
- **Character limits & benchmarks:** Confirm LinkedIn character limits in `components/Counter.tsx` and keep directional benchmark figures calibrated to your audience.
- **Not affiliated with LinkedIn.**

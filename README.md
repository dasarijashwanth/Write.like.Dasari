# WriteLikeDasari

LinkedIn writing tools built with Next.js (App Router), React and TypeScript.

## Run it

You need Node 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Open http://localhost:3000. Everything except AI works without a key. For AI, put your Anthropic API key in `.env.local` and restart.

## Deploy to Vercel

1. Push this folder to a GitHub repository and import it in Vercel.
2. Add `ANTHROPIC_API_KEY` under Environment Variables.
3. Deploy.

## Where things are

| Path | What it holds |
|---|---|
| `app/` | One folder per page, plus `globals.css` for all styling |
| `app/api/ai/route.ts` | The only place that uses your API key |
| `components/` | Studio, generators, carousel, counter and shared parts |
| `lib/unicode.ts` | Bold, italic and other letter styles |
| `lib/generators.ts` | Form fields and example output for each generator |
| `lib/prompts.ts` | The AI prompts |

To change colours, edit the variables at the top of `app/globals.css`. Slide themes are in `lib/slides.ts`.

## Before you launch

- **AI limit:** the limit per visitor is held in memory, so it resets on restart and is not shared between serverless instances. Use a shared store such as Redis for a public site, and set a spend limit on your Anthropic account.
- **Video downloader:** the page is a placeholder. It needs a server and a review of LinkedIn's terms on automated downloading.
- **Pricing:** plans and prices are samples. There are no accounts or payments.
- **Character limits:** confirm the LinkedIn limits in `components/Counter.tsx`.

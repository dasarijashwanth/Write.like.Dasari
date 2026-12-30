import { buildPrompt, VOICE } from "@/lib/prompts";
import type { Fields } from "@/lib/prompts";

export const maxDuration = 60;

const MAX_INPUT = 6000;
const HOUR = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

/** Simple in-memory limit. Use a shared store such as Redis for a public site. */
function overLimit(visitor: string): boolean {
  const limit = Number(process.env.AI_REQUESTS_PER_HOUR) || 20;
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(visitor) ?? []).filter((time) => now - time < HOUR);
  if (recent.length >= limit) return true;
  hits.set(visitor, [...recent, now]);
  return false;
}

const fail = (error: string, status: number) => Response.json({ error }, { status });

function readFields(value: unknown): Fields | null {
  if (typeof value !== "object" || value === null) return null;
  const fields: Fields = {};
  let total = 0;
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry !== "string") return null;
    total += entry.length;
    fields[key] = entry.trim();
  }
  return total <= MAX_INPUT ? fields : null;
}

/** Pulls the JSON array out of an answer, even if it came wrapped in a code block. */
function readArray(text: string): unknown[] {
  const list: unknown = JSON.parse(text.slice(text.indexOf("["), text.lastIndexOf("]") + 1));
  if (!Array.isArray(list) || list.length === 0) throw new Error("Expected a list");
  return list;
}

export async function POST(request: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return fail("AI isn’t set up yet. Add ANTHROPIC_API_KEY to .env.local and restart.", 503);

  const body = (await request.json().catch(() => null)) as { task?: unknown; fields?: unknown } | null;
  const task = typeof body?.task === "string" ? body.task : "";
  const fields = readFields(body?.fields);
  if (!fields) return fail(`Keep the text under ${MAX_INPUT.toLocaleString("en-US")} characters.`, 400);
  const prompt = buildPrompt(task, fields);
  if (!prompt) return fail("Something is missing from the form.", 400);

  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (overLimit(visitor)) return fail("You’ve reached the hourly AI limit. Try again later.", 429);

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-6",
        max_tokens: 4000,
        system: VOICE,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: AbortSignal.timeout(50_000),
    });

    if (!response.ok) {
      console.error("Anthropic API error", response.status, await response.text());
      return response.status === 429 || response.status === 529
        ? fail("The AI is busy. Wait a minute and try again.", 503)
        : fail("The AI request failed. Check the server log.", 502);
    }

    const data = (await response.json()) as { content?: { type: string; text?: string }[] };
    const text = (data.content ?? []).map((part) => (part.type === "text" ? part.text ?? "" : "")).join("").trim();
    if (!text) return fail("The AI returned nothing. Try again.", 502);

    if (task === "edit") return Response.json({ result: text });
    const list = readArray(text);
    if (task !== "carousel") return Response.json({ result: list.map(String) });
    const slides = list.map((item) => {
      const slide = item as { title?: unknown; body?: unknown } | null;
      return { title: String(slide?.title ?? ""), body: String(slide?.body ?? "") };
    });
    return Response.json({ result: slides.filter((slide) => slide.title) });
  } catch (error) {
    console.error("AI route failed", error);
    return fail("The AI didn’t give a usable answer. Try again.", 502);
  }
}

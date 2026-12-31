import { NextResponse } from "next/server";

export const maxDuration = 20;

const ALLOWED_HOSTS = new Set([
  "www.linkedin.com",
  "linkedin.com",
  "m.linkedin.com",
  "lnkd.in",
  "dms.licdn.com",
]);

function isAllowedHost(url: URL): boolean {
  if (url.protocol !== "https:") return false;
  if (ALLOWED_HOSTS.has(url.hostname)) return true;
  // Allow public LinkedIn CDN subdomains for direct video URLs
  return url.hostname.endsWith(".licdn.com");
}

function unescapeHtml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function extractMeta(html: string, key: string): string | null {
  const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`, "i");
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`, "i");
  const hit = html.match(re1)?.[1] ?? html.match(re2)?.[1];
  return hit ? unescapeHtml(hit.trim()) : null;
}

function extractVideoUrl(html: string): string | null {
  const og =
    extractMeta(html, "og:video:secure_url") ??
    extractMeta(html, "og:video:url") ??
    extractMeta(html, "og:video");
  if (og && /^https:\/\//i.test(og)) return og;

  // Check public JSON-LD VideoObject contentUrl if present
  const jsonLd = html.match(/"contentUrl"\s*:\s*"(https:[^"]+\.mp4[^"]*)"/i)?.[1];
  if (jsonLd) return unescapeHtml(jsonLd.replace(/\\\//g, "/"));

  // Check direct public licdn mp4 URL embedded in public metadata
  const direct = html.match(/https:\/\/[a-z0-9.-]*licdn\.com\/[^"'\s<>]+\.mp4[^"'\s<>]*/i)?.[0];
  if (direct) return unescapeHtml(direct.replace(/\\\//g, "/"));

  return null;
}

/**
 * Checks public OpenGraph metadata for a LinkedIn video URL without login, cookies,
 * or anti-bot bypass. If LinkedIn blocks or gates the post, returns a clear error.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { url?: unknown; confirmed?: unknown } | null;
  if (!body?.confirmed) {
    return NextResponse.json(
      { error: "Please confirm you own this video or have permission to download it." },
      { status: 400 },
    );
  }

  const raw = typeof body.url === "string" ? body.url.trim() : "";
  if (!raw) {
    return NextResponse.json({ error: "Paste a public LinkedIn post or direct video URL." }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return NextResponse.json({ error: "That does not look like a valid URL." }, { status: 400 });
  }

  if (!isAllowedHost(parsed)) {
    return NextResponse.json(
      { error: "Only public https://linkedin.com, lnkd.in, or licdn.com links are supported." },
      { status: 400 },
    );
  }

  // If the user pasted a direct public CDN mp4 link, return it directly.
  if (parsed.hostname.endsWith(".licdn.com") && /\.mp4(\?|$)/i.test(parsed.pathname + parsed.search)) {
    return NextResponse.json({
      videoUrl: parsed.toString(),
      title: "Direct LinkedIn video",
      thumbnail: null,
    });
  }

  try {
    const res = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      headers: {
        accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(12_000),
    });

    if (res.status === 999 || res.status === 401 || res.status === 403) {
      return NextResponse.json(
        {
          error:
            "LinkedIn blocked automated access to this page (status " +
            res.status +
            "). Private or gated posts cannot be fetched here. Upload your own video file below to grab a thumbnail frame instead.",
        },
        { status: 422 },
      );
    }

    if (!res.ok) {
      return NextResponse.json(
        { error: `Could not reach that public post (HTTP ${res.status}).` },
        { status: 502 },
      );
    }

    const finalUrl = res.url || "";
    if (/\/login|\/authwall|\/checkpoint/i.test(finalUrl)) {
      return NextResponse.json(
        {
          error:
            "LinkedIn redirected this link to a login wall, so no public video metadata is available.",
        },
        { status: 422 },
      );
    }

    const html = await res.text();
    const videoUrl = extractVideoUrl(html);
    if (!videoUrl) {
      return NextResponse.json(
        {
          error:
            "No public video stream was found in that page's metadata. The post may contain text/images only, or LinkedIn may hide the video stream behind login.",
        },
        { status: 404 },
      );
    }

    const title = extractMeta(html, "og:title") ?? "LinkedIn video";
    const thumbnail = extractMeta(html, "og:image");

    return NextResponse.json({ videoUrl, title, thumbnail });
  } catch {
    return NextResponse.json(
      { error: "Request timed out or failed to load the public post." },
      { status: 502 },
    );
  }
}

import { NextResponse } from "next/server";

export const maxDuration = 30;

function isAllowedVideoUrl(value: string): URL | null {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") return null;
    if (!parsed.hostname.endsWith(".licdn.com")) return null;
    if (!/\.mp4(\?|$)/i.test(parsed.pathname + parsed.search) && !/\/playlist\/vid\//i.test(parsed.pathname)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/** Streams a public LinkedIn CDN video file with Content-Disposition: attachment so browsers save it directly. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get("url") ?? "";
  const parsed = isAllowedVideoUrl(raw);
  if (!parsed) {
    return NextResponse.json({ error: "Invalid or unsupported video URL." }, { status: 400 });
  }

  try {
    const upstream = await fetch(parsed.toString(), {
      signal: AbortSignal.timeout(25_000),
    });
    if (!upstream.ok || !upstream.body) {
      return NextResponse.json({ error: "Could not download video stream." }, { status: 502 });
    }

    const headers = new Headers();
    headers.set("content-type", upstream.headers.get("content-type") || "video/mp4");
    headers.set("content-disposition", 'attachment; filename="linkedin-video.mp4"');
    const length = upstream.headers.get("content-length");
    if (length) headers.set("content-length", length);

    return new Response(upstream.body, { status: 200, headers });
  } catch {
    return NextResponse.json({ error: "Download timed out." }, { status: 502 });
  }
}

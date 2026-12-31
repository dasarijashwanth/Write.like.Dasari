"use client";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { CopyButton } from "@/components/CopyButton";

interface LookupResult {
  videoUrl: string;
  title: string;
  thumbnail: string | null;
}

export function VideoTool() {
  const [url, setUrl] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<LookupResult | null>(null);

  // Local frame grabber state (100% browser-only for owned video files)
  const [localUrl, setLocalUrl] = useState<string | null>(null);
  const [localName, setLocalName] = useState<string | null>(null);
  const [frameStatus, setFrameStatus] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    return () => {
      if (localUrl) URL.revokeObjectURL(localUrl);
    };
  }, [localUrl]);

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);
    if (!confirmed) {
      setError("Confirm you own this video or have permission to download it.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/video", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: url.trim(), confirmed }),
      });
      const data = (await res.json()) as LookupResult & { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not look up that video.");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while checking that link.");
    } finally {
      setBusy(false);
    }
  }

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("video/")) return;
    setFrameStatus("");
    setLocalName(file.name);
    setLocalUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  }

  function captureFrame() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) {
      setFrameStatus("Wait for the video to load before capturing a frame.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const link = document.createElement("a");
    link.download = `thumbnail-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setFrameStatus(`Saved ${canvas.width} × ${canvas.height} thumbnail PNG.`);
  }

  return (
    <div className="page">
      <section className="gen">
        <div className="gen-form">
          <h1>Download LinkedIn Videos for Free</h1>
          <p>
            Look up public video metadata from a LinkedIn post URL you own or have permission to save, or upload your own clip to grab a crisp thumbnail frame locally.
          </p>

          <form onSubmit={lookup} className="stack">
            <label>
              Public LinkedIn post URL (or direct licdn.com MP4)
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
                placeholder="https://www.linkedin.com/posts/..."
              />
            </label>

            <label className="check-row">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
              />
              <span>I own this video or have permission to download it.</span>
            </label>

            <button type="submit" className="btn" disabled={busy}>
              {busy ? "Checking public metadata..." : "Fetch public video"}
            </button>
          </form>

          {error && (
            <div className="panel-soft gap-top" role="alert">
              <b>Could not fetch video</b>
              <p className="note gap-top">{error}</p>
            </div>
          )}

          <p className="note gap-top">
            This endpoint only reads publicly exposed OpenGraph metadata with zero cookies, logins, or anti-bot bypass. LinkedIn frequently blocks server requests from cloud IPs.
          </p>
        </div>

        <div>
          <h2>Public lookup result</h2>
          {result ? (
            <div className="panel-soft gap-top">
              <h3>{result.title}</h3>
              <video
                src={result.videoUrl}
                poster={result.thumbnail ?? undefined}
                controls
                playsInline
                className="vid-preview gap-top"
              />
              <div className="row gap-top">
                <a
                  className="btn"
                  href={`/api/video/download?url=${encodeURIComponent(result.videoUrl)}`}
                  download="linkedin-video.mp4"
                >
                  Download MP4
                </a>
                <a className="btn line" href={result.videoUrl} target="_blank" rel="noopener noreferrer">
                  Open video
                </a>
                <CopyButton text={result.videoUrl} label="Copy video URL" />
              </div>
            </div>
          ) : (
            <p className="note gap-top">
              Paste a public post URL on the left to inspect whether LinkedIn exposes a direct MP4 link.
            </p>
          )}

          <hr className="legal-divider" />

          <h2>Local thumbnail frame grabber (works offline)</h2>
          <p className="note gap-top">
            Upload a video file you already own to scrub to the exact moment you want and save a PNG cover frame. Stays 100% in your browser.
          </p>
          <div className="dropzone gap-top">
            <input type="file" accept="video/*" onChange={handleFile} aria-label="Choose video file" />
            {localName && <span className="note">{localName}</span>}
          </div>

          {localUrl && (
            <div className="panel-soft gap-top">
              <video ref={videoRef} src={localUrl} controls playsInline className="vid-preview" />
              <div className="row gap-top">
                <button type="button" className="btn" onClick={captureFrame}>
                  Save current frame as PNG
                </button>
                {frameStatus && <span className="note" role="status">{frameStatus}</span>}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="band faq">
        <h2>How public LinkedIn video lookup works</h2>
        <details open>
          <summary>Why do some LinkedIn URLs fail here?</summary>
          <p>LinkedIn does not offer a public video download API. When a cloud server fetches a post page without signing in, LinkedIn sometimes returns a login wall or status 999. We do not bypass those gates.</p>
        </details>
        <details>
          <summary>Is the local thumbnail grabber private?</summary>
          <p>Yes. Any video file you select in the frame grabber is decoded directly in your browser memory and never uploaded anywhere.</p>
        </details>
      </section>
    </div>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";

interface BannerTemplate {
  id: string;
  name: string;
  bg1: string;
  bg2: string;
  ink: string;
  accent: string;
  pattern: "circles" | "grid" | "stripe" | "wave" | "dots" | "blocks";
}

const TEMPLATES: BannerTemplate[] = [
  { id: "warm", name: "Warm Editorial", bg1: "#ffd5b5", bg2: "#fdeee2", ink: "#3b2420", accent: "#a83e55", pattern: "circles" },
  { id: "berry", name: "Berry Studio", bg1: "#a83e55", bg2: "#752538", ink: "#fffaf6", accent: "#ffd866", pattern: "stripe" },
  { id: "espresso", name: "Dark Espresso", bg1: "#3b2420", bg2: "#261613", ink: "#fffaf6", accent: "#ffd866", pattern: "grid" },
  { id: "sun", name: "Sunburst Note", bg1: "#ffd866", bg2: "#ffc34d", ink: "#3b2420", accent: "#a83e55", pattern: "dots" },
  { id: "cream", name: "Minimal Cream", bg1: "#fffaf6", bg2: "#f5e6dc", ink: "#3b2420", accent: "#a83e55", pattern: "blocks" },
  { id: "slate", name: "Calm Slate", bg1: "#1f2937", bg2: "#111827", ink: "#f9fafb", accent: "#60a5fa", pattern: "wave" },
  { id: "forest", name: "Deep Pine", bg1: "#1b4332", bg2: "#081c15", ink: "#f8faf7", accent: "#d8f3dc", pattern: "circles" },
  { id: "ocean", name: "Clean Cobalt", bg1: "#1e3a8a", bg2: "#172554", ink: "#f8fafc", accent: "#fbbf24", pattern: "grid" },
];

const W = 1584;
const H = 396;

function drawBanner(
  canvas: HTMLCanvasElement,
  tpl: BannerTemplate,
  headline: string,
  subline: string,
  showAvatarGuide: boolean,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, tpl.bg1);
  grad.addColorStop(1, tpl.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  if (tpl.pattern === "circles") {
    ctx.fillStyle = tpl.accent;
    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.arc(1380, 120, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    ctx.arc(1490, 320, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.1;
    ctx.beginPath();
    ctx.arc(210, 360, 180, 0, Math.PI * 2);
    ctx.fill();
  } else if (tpl.pattern === "grid") {
    ctx.strokeStyle = tpl.accent;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 2;
    for (let x = 0; x <= W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  } else if (tpl.pattern === "stripe") {
    ctx.fillStyle = tpl.accent;
    ctx.globalAlpha = 0.16;
    for (let x = 1040; x < W + 200; x += 86) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.rotate(-0.32);
      ctx.fillRect(0, -100, 34, 650);
      ctx.restore();
    }
  } else if (tpl.pattern === "dots") {
    ctx.fillStyle = tpl.accent;
    ctx.globalAlpha = 0.22;
    for (let x = 960; x < W; x += 48) {
      for (let y = 40; y < H; y += 48) {
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (tpl.pattern === "blocks") {
    ctx.fillStyle = tpl.accent;
    ctx.globalAlpha = 0.14;
    ctx.fillRect(1180, 0, 404, 396);
    ctx.globalAlpha = 0.24;
    ctx.fillRect(1280, 68, 220, 260);
    ctx.globalAlpha = 0.9;
    ctx.fillRect(360, 0, 12, H);
  } else if (tpl.pattern === "wave") {
    ctx.fillStyle = tpl.accent;
    ctx.globalAlpha = 0.18;
    ctx.beginPath();
    ctx.moveTo(0, 290);
    ctx.bezierCurveTo(420, 180, 880, 390, W, 200);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Right-aligned safe area text so profile photo on the bottom-left never overlaps
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = tpl.accent;
  ctx.fillRect(W - 92 - 96, 118, 96, 8);

  if (headline.trim()) {
    ctx.fillStyle = tpl.ink;
    ctx.font = "700 54px system-ui, -apple-system, sans-serif";
    ctx.fillText(headline.trim(), W - 92, 194, 1020);
  }

  if (subline.trim()) {
    ctx.fillStyle = tpl.ink;
    ctx.globalAlpha = 0.82;
    ctx.font = "500 28px system-ui, -apple-system, sans-serif";
    ctx.fillText(subline.trim(), W - 92, 260, 1020);
    ctx.globalAlpha = 1;
  }

  if (showAvatarGuide) {
    ctx.save();
    ctx.strokeStyle = tpl.ink;
    ctx.globalAlpha = 0.45;
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(216, 360, 148, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.font = "600 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = tpl.ink;
    ctx.fillText("Profile photo safe zone", 216, 336);
    ctx.restore();
  }
}

function BannerThumb({
  tpl,
  headline,
  subline,
}: {
  tpl: BannerTemplate;
  headline: string;
  subline: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (ref.current) {
      drawBanner(ref.current, tpl, headline, subline, false);
    }
  }, [tpl, headline, subline]);

  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      className="banner-thumb"
      aria-label={`Example preview of ${tpl.name} banner style`}
    />
  );
}

export function BannerLibrary() {
  const [tplId, setTplId] = useState(TEMPLATES[0].id);
  const [headline, setHeadline] = useState("Turning complex ideas into clear products");
  const [subline, setSubline] = useState("Product design · AI workflows · Weekly notes");
  const [showGuide, setShowGuide] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const tpl = TEMPLATES.find((t) => t.id === tplId) ?? TEMPLATES[0];

  useEffect(() => {
    if (canvasRef.current) {
      drawBanner(canvasRef.current, tpl, headline, subline, showGuide);
    }
  }, [tpl, headline, subline, showGuide]);

  function download() {
    const temp = document.createElement("canvas");
    temp.width = W;
    temp.height = H;
    drawBanner(temp, tpl, headline, subline, false);
    const link = document.createElement("a");
    link.download = `linkedin-banner-${tpl.id}.png`;
    link.href = temp.toDataURL("image/png");
    link.click();
  }

  return (
    <section className="page band">
      <h1>Background banner library</h1>
      <p className="lead">
        Pick a clean 1584 × 396 LinkedIn background, add an optional tagline, and download the PNG directly.
      </p>

      <div className="banner-stage gap-top">
        <canvas ref={canvasRef} width={W} height={H} className="banner-canvas" />
      </div>

      <div className="banner-controls gap-top">
        <div className="two-col">
          <label>
            Main line (optional)
            <input value={headline} onChange={(e) => setHeadline(e.target.value)} maxLength={68} />
          </label>
          <label>
            Subline (optional)
            <input value={subline} onChange={(e) => setSubline(e.target.value)} maxLength={80} />
          </label>
        </div>

        <div className="row spread gap-top">
          <label className="check-row">
            <input type="checkbox" checked={showGuide} onChange={(e) => setShowGuide(e.target.checked)} />
            Show profile photo safe zone (hidden on export)
          </label>
          <button type="button" className="btn" onClick={download}>
            Download 1584 × 396 PNG
          </button>
        </div>
      </div>

      <h2 className="gap-top-lg">Example gallery (live preview)</h2>
      <p className="note gap-top">Every style updates live with your headline and subline. Click any preview to switch.</p>
      <div className="banner-grid gap-top">
        {TEMPLATES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === tpl.id ? "banner-swatch on" : "banner-swatch"}
            onClick={() => setTplId(item.id)}
          >
            <BannerThumb tpl={item} headline={headline} subline={subline} />
            <b>{item.name}</b>
          </button>
        ))}
      </div>
    </section>
  );
}

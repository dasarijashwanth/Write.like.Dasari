export interface Slide { id: string; title: string; body: string }
export interface Theme { name: string; background: string; text: string; accent: string }

export const SLIDE_W = 1080;
export const SLIDE_H = 1350;

export const THEMES: Theme[] = [
  { name: "Berry", background: "#a83e55", text: "#ffffff", accent: "#ffd866" },
  { name: "Butter", background: "#ffd866", text: "#3b2420", accent: "#a83e55" },
  { name: "Cocoa", background: "#3b2420", text: "#ffffff", accent: "#ff8a5c" },
  { name: "Paper", background: "#ffffff", text: "#3b2420", accent: "#a83e55" },
  { name: "Apricot", background: "#ff8a5c", text: "#3b2420", accent: "#ffffff" },
];

export const SAMPLE_SLIDES: Slide[] = [
  { id: "s1", title: "Five ways to make a post easier to read", body: "Swipe for the short version" },
  { id: "s2", title: "Lead with the result", body: "Put the outcome in line one. The story can wait." },
  { id: "s3", title: "One idea per post", body: "If it needs two headings, it is two posts." },
  { id: "s4", title: "Leave white space", body: "Two lines, then a break. Most people read on a phone." },
  { id: "s5", title: "Keep the ending open", body: "Ask something you want to know the answer to." },
  { id: "s6", title: "Then cut one more line", body: "The post is ready when nothing else can go." },
];

export const newId = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

interface DrawOptions {
  slide: Slide; index: number; total: number; theme: Theme; author: string;
  displayFont: string; bodyFont: string;
}

/** Draws one slide. The preview and the PDF use this same picture. */
export function drawSlide(canvas: HTMLCanvasElement, o: DrawOptions) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { slide, index, theme } = o;
  const left = 90;
  const width = SLIDE_W - left * 2;

  ctx.fillStyle = theme.background;
  ctx.fillRect(0, 0, SLIDE_W, SLIDE_H);
  ctx.fillStyle = theme.accent;
  if (index === 0) {
    ctx.beginPath();
    ctx.arc(960, 150, 330, 0, Math.PI * 2);
    ctx.fill();
  } else ctx.fillRect(left, 110, 140, 18);

  ctx.fillStyle = theme.text;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";

  // Shrink the title until it fits its space.
  let size = index ? 96 : 124;
  let lines: string[] = [];
  for (; size >= 40; size -= 6) {
    ctx.font = `700 ${size}px ${o.displayFont}`;
    lines = wrap(ctx, slide.title, width);
    const fits = lines.every((line) => ctx.measureText(line).width <= width);
    if (fits && lines.length * size <= 520) break;
  }
  let y = index ? 200 : 520;
  for (const line of lines) {
    ctx.fillText(line, left, y);
    y += size * 1.08;
  }

  y += 36;
  ctx.font = `500 46px ${o.bodyFont}`;
  for (const line of wrap(ctx, slide.body, width)) {
    if (y > 1160) break;
    ctx.fillText(line, left, y);
    y += 64;
  }

  ctx.font = `600 34px ${o.bodyFont}`;
  ctx.fillText(o.author, left, 1240);
  ctx.textAlign = "right";
  ctx.fillText(`${index + 1} / ${o.total}`, SLIDE_W - left, 1240);
}

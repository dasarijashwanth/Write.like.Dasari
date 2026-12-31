export interface Slide {
  id: string;
  title: string;
  body: string;
}

export type ThemeCategory = "Warm" | "Minimal" | "Dark" | "Vibrant";
export type LayoutId = "orb" | "grid" | "stripe" | "frame" | "split" | "dots" | "wave" | "minimal";
export type TemplateCategory = "Frameworks" | "Storytelling" | "Lists & Tips" | "Career & Growth";

export interface Theme {
  name: string;
  category: ThemeCategory;
  background: string;
  text: string;
  accent: string;
}

export interface LayoutDef {
  id: LayoutId;
  name: string;
  hint: string;
}

export interface CarouselTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  summary: string;
  themeName: string;
  layout: LayoutId;
  slides: { title: string; body: string }[];
}

export const SLIDE_W = 1080;
export const SLIDE_H = 1350;

export const THEME_CATEGORIES: ThemeCategory[] = ["Warm", "Minimal", "Dark", "Vibrant"];

export const THEMES: Theme[] = [
  // Warm & Editorial
  { name: "Berry", category: "Warm", background: "#a83e55", text: "#ffffff", accent: "#ffd866" },
  { name: "Butter", category: "Warm", background: "#ffd866", text: "#3b2420", accent: "#a83e55" },
  { name: "Apricot", category: "Warm", background: "#ff8a5c", text: "#3b2420", accent: "#ffffff" },
  { name: "Terracotta", category: "Warm", background: "#b85038", text: "#fffaf6", accent: "#ffd5b5" },
  { name: "Cream", category: "Warm", background: "#fff6ec", text: "#3b2420", accent: "#a83e55" },

  // Minimal & Clean
  { name: "Paper", category: "Minimal", background: "#ffffff", text: "#1f1a18", accent: "#a83e55" },
  { name: "LinkedIn", category: "Minimal", background: "#f3f6f8", text: "#191919", accent: "#0a66c2" },
  { name: "Fog", category: "Minimal", background: "#e9ecef", text: "#1e293b", accent: "#334155" },
  { name: "Sage", category: "Minimal", background: "#edf4ef", text: "#1b4332", accent: "#40916c" },
  { name: "Sand", category: "Minimal", background: "#f4ede2", text: "#2e241b", accent: "#8d6e4c" },

  // Dark & Bold
  { name: "Cocoa", category: "Dark", background: "#3b2420", text: "#ffffff", accent: "#ff8a5c" },
  { name: "Midnight", category: "Dark", background: "#0f172a", text: "#f8fafc", accent: "#38bdf8" },
  { name: "Obsidian", category: "Dark", background: "#141414", text: "#fafafa", accent: "#ffd866" },
  { name: "Forest", category: "Dark", background: "#132a20", text: "#f4fbf7", accent: "#74c69d" },

  // Vibrant & Modern
  { name: "Cobalt", category: "Vibrant", background: "#1d4ed8", text: "#ffffff", accent: "#fde047" },
  { name: "Coral", category: "Vibrant", background: "#e11d48", text: "#ffffff", accent: "#ffe4e6" },
  { name: "Plum", category: "Vibrant", background: "#581c87", text: "#faf5ff", accent: "#f0abfc" },
  { name: "Teal", category: "Vibrant", background: "#0f766e", text: "#f0fdfa", accent: "#fde68a" },
];

export const LAYOUTS: LayoutDef[] = [
  { id: "orb", name: "Classic orb", hint: "Circle accent + bar" },
  { id: "grid", name: "Tech grid", hint: "Graph paper + pill" },
  { id: "stripe", name: "Bold stripe", hint: "Diagonal ribbons" },
  { id: "frame", name: "Editorial frame", hint: "Inset border + numeral" },
  { id: "split", name: "Split header", hint: "Two-tone band" },
  { id: "dots", name: "Dot matrix", hint: "Dotted texture + index" },
  { id: "wave", name: "Soft wave", hint: "Curved lower accent" },
  { id: "minimal", name: "Pure minimal", hint: "Swiss rule + air" },
];

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  "Frameworks",
  "Storytelling",
  "Lists & Tips",
  "Career & Growth",
];

export const TEMPLATES: CarouselTemplate[] = [
  {
    id: "easy-read",
    name: "5 ways to write clearer",
    category: "Lists & Tips",
    summary: "Short practical tips with a crisp swipe cover.",
    themeName: "Berry",
    layout: "orb",
    slides: [
      { title: "Five ways to make a post easier to read", body: "Swipe for the short version" },
      { title: "Lead with the result", body: "Put the outcome in line one. The story can wait." },
      { title: "One idea per post", body: "If it needs two headings, it is two posts." },
      { title: "Leave white space", body: "Two lines, then a break. Most people read on a phone." },
      { title: "Keep the ending open", body: "Ask something you want to know the answer to." },
      { title: "Then cut one more line", body: "The post is ready when nothing else can go." },
    ],
  },
  {
    id: "five-step",
    name: "5-step operating system",
    category: "Frameworks",
    summary: "Break any repeatable workflow into five clean steps.",
    themeName: "Cobalt",
    layout: "split",
    slides: [
      { title: "The 5-step system I run every week", body: "Copy this process and save two hours" },
      { title: "Step 1: Capture rough ideas", body: "Write down one sentence the moment a problem annoys you." },
      { title: "Step 2: Pick one winner", body: "Ignore the backlog. Choose the idea with the clearest proof." },
      { title: "Step 3: Outline three bullets", body: "Hook, lesson, example. No fancy formatting yet." },
      { title: "Step 4: Cut filler words", body: "Read it aloud. Delete any line that slows you down." },
      { title: "Step 5: Ship and review", body: "Check what earned comments, not just views." },
    ],
  },
  {
    id: "problem-fix",
    name: "Problem, Fix, Proof",
    category: "Frameworks",
    summary: "Structure a sharp case study in 5 fast slides.",
    themeName: "Midnight",
    layout: "frame",
    slides: [
      { title: "How we cut weekly status time by 60%", body: "Problem, fix, and what actually changed" },
      { title: "The problem", body: "Our Monday call took an hour and nobody left knowing what was blocked." },
      { title: "What we tried first", body: "Longer docs made it worse. People skimmed instead of preparing." },
      { title: "The simple fix", body: "Everyone writes three lines on Friday. We read silently for five minutes." },
      { title: "The proof", body: "Meetings dropped to 20 minutes and decisions moved the same day." },
    ],
  },
  {
    id: "before-after",
    name: "Before vs After makeover",
    category: "Frameworks",
    summary: "Compare weak vs sharp habits side by side.",
    themeName: "Paper",
    layout: "grid",
    slides: [
      { title: "Before vs after: LinkedIn headlines", body: "Small wording changes that boost clicks" },
      { title: "Before: Job title only", body: "Senior Product Designer at Acme Corp." },
      { title: "After: Clear value", body: "Product Designer helping SaaS teams turn messy workflows into calm tools." },
      { title: "Before: Buzzword list", body: "Passionate, driven, results-focused team player." },
      { title: "After: Concrete proof", body: "Shipped onboarding flows used by 40k+ monthly teams." },
    ],
  },
  {
    id: "lesson-arc",
    name: "Personal lesson story",
    category: "Storytelling",
    summary: "Tell a grounded mistake-to-insight story.",
    themeName: "Cocoa",
    layout: "wave",
    slides: [
      { title: "I almost shipped the wrong thing", body: "Here is the question that stopped me" },
      { title: "I spent two weeks polishing", body: "Every pixel was clean. The flow looked great in demos." },
      { title: "Then one user tried it", body: "They paused for ten seconds and asked where to start." },
      { title: "What I missed", body: "I built for people who already knew our terms, not newcomers." },
      { title: "The rule I keep now", body: "Show a rough draft on day two. Polish comes last." },
    ],
  },
  {
    id: "pivot-story",
    name: "Quiet pivot narrative",
    category: "Storytelling",
    summary: "Share a turning point with editorial calm.",
    themeName: "Cream",
    layout: "minimal",
    slides: [
      { title: "Two years ago I dreaded posting", body: "What actually changed my mind" },
      { title: "I thought I needed big news", body: "Launches, promotions, awards. None happened every week." },
      { title: "Then I changed the bar", body: "Instead of big wins, I wrote one useful note from my day." },
      { title: "People replied to small stuff", body: "A 10-line checklist beat my longest polished essay." },
      { title: "Start smaller than you think", body: "One clear observation helps someone more than waiting." },
    ],
  },
  {
    id: "mistakes",
    name: "5 mistakes to avoid",
    category: "Lists & Tips",
    summary: "High-contrast warning deck for fast swipes.",
    themeName: "Coral",
    layout: "stripe",
    slides: [
      { title: "5 mistakes quietly killing your reach", body: "Easy fixes you can apply today" },
      { title: "1. Burying line one", body: "If the hook hides under the fold, most readers never click more." },
      { title: "2. Three ideas at once", body: "Pick one clear point per post and save the rest for tomorrow." },
      { title: "3. Giant text blocks", body: "Break paragraphs after one or two lines for phone readers." },
      { title: "4. Over-styling every word", body: "Save bold Unicode for a line or two so search and screen readers work." },
      { title: "5. Closing with nothing", body: "End with a real question or one concrete takeaway." },
    ],
  },
  {
    id: "checklist",
    name: "Pre-publish checklist",
    category: "Lists & Tips",
    summary: "Save-worthy checklist deck with dot accents.",
    themeName: "Forest",
    layout: "dots",
    slides: [
      { title: "My 2-minute post checklist", body: "Bookmark this before you hit publish" },
      { title: "Does line one stand alone?", body: "Keep it under 80 characters and specific." },
      { title: "Can you cut one paragraph?", body: "Shorter drafts almost always read sharper." },
      { title: "Did you verify every number?", body: "Never guess metrics or leave placeholder brackets." },
      { title: "How does it look on a phone?", body: "Check the fold and blank-line spacing before pasting." },
    ],
  },
  {
    id: "career-tips",
    name: "Job search playbook",
    category: "Career & Growth",
    summary: "Clean LinkedIn-toned guide for candidates.",
    themeName: "LinkedIn",
    layout: "grid",
    slides: [
      { title: "4 small profile edits recruiters notice", body: "Skip the full rewrite and start here" },
      { title: "Headline keywords", body: "Add the role and tools recruiters actually type in search." },
      { title: "First two About lines", body: "Lead with what you solve, not a list of adjectives." },
      { title: "Concrete outcomes", body: "Swap tasks for one clear result or project you shipped." },
      { title: "Calm custom banner", body: "Replace the default backdrop with one sharp sentence." },
    ],
  },
  {
    id: "manager-notes",
    name: "First-year manager notes",
    category: "Career & Growth",
    summary: "Warm editorial deck for leaders and mentors.",
    themeName: "Sand",
    layout: "frame",
    slides: [
      { title: "Notes from my first year managing", body: "What actually helped the team move" },
      { title: "Listen before fixing", body: "Most updates need a calm sounding board, not a faster answer." },
      { title: "Write decisions down", body: "A two-line summary prevents three follow-up meetings." },
      { title: "Protect maker time", body: "Group check-ins together so afternoons stay clear." },
      { title: "Give specific praise", body: "Name the exact choice that helped, not just good job." },
    ],
  },
];

export const SAMPLE_SLIDES: Slide[] = TEMPLATES[0].slides.map((s, i) => ({ ...s, id: `s${i + 1}` }));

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
  slide: Slide;
  index: number;
  total: number;
  theme: Theme;
  layout?: LayoutId;
  author: string;
  displayFont: string;
  bodyFont: string;
}

function drawDecor(ctx: CanvasRenderingContext2D, o: DrawOptions) {
  const { index, theme, layout = "orb" } = o;
  const left = 90;

  ctx.save();
  ctx.fillStyle = theme.accent;
  ctx.strokeStyle = theme.accent;

  if (layout === "orb") {
    if (index === 0) {
      ctx.beginPath();
      ctx.arc(960, 150, 330, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(left, 110, 140, 18);
    }
  } else if (layout === "grid") {
    ctx.globalAlpha = 0.14;
    ctx.lineWidth = 2;
    for (let x = 0; x <= SLIDE_W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, SLIDE_H);
      ctx.stroke();
    }
    for (let y = 0; y <= SLIDE_H; y += 90) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(SLIDE_W, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillRect(left, 108, 120, 46);
    ctx.fillStyle = theme.background;
    ctx.font = `700 28px ${o.displayFont}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(index === 0 ? "GUIDE" : `0${index}`, left + 60, 132);
  } else if (layout === "stripe") {
    ctx.globalAlpha = 0.22;
    for (let x = 760; x < SLIDE_W + 400; x += 92) {
      ctx.save();
      ctx.translate(x, -60);
      ctx.rotate(-0.34);
      ctx.fillRect(0, 0, 36, 1600);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.fillRect(left, 110, 18, 100);
  } else if (layout === "frame") {
    ctx.lineWidth = 10;
    ctx.globalAlpha = 0.85;
    ctx.strokeRect(46, 46, SLIDE_W - 92, SLIDE_H - 92);
    ctx.globalAlpha = 0.18;
    ctx.font = `800 220px ${o.displayFont}`;
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText(index === 0 ? "★" : `0${index}`, SLIDE_W - 96, 86);
  } else if (layout === "split") {
    ctx.fillRect(0, 0, SLIDE_W, index === 0 ? 340 : 180);
    ctx.fillStyle = theme.background;
    ctx.fillRect(left, index === 0 ? 270 : 112, 160, 14);
  } else if (layout === "dots") {
    ctx.globalAlpha = 0.28;
    for (let x = 680; x <= 1020; x += 48) {
      for (let y = 90; y <= (index === 0 ? 430 : 280); y += 48) {
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillRect(left, 112, 86, 14);
  } else if (layout === "wave") {
    ctx.globalAlpha = 0.24;
    ctx.beginPath();
    ctx.moveTo(0, 1040);
    ctx.bezierCurveTo(320, 900, 740, 1180, SLIDE_W, 990);
    ctx.lineTo(SLIDE_W, SLIDE_H);
    ctx.lineTo(0, SLIDE_H);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(left + 20, 128, 22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Pure minimal
    ctx.globalAlpha = 0.9;
    ctx.fillRect(left, 1160, SLIDE_W - left * 2, 4);
    ctx.fillRect(left, 120, 64, 6);
  }

  ctx.restore();
}

/** Draws one slide. Both the live preview and PDF/PNG export use this same function. */
export function drawSlide(canvas: HTMLCanvasElement, o: DrawOptions) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { slide, index, theme, layout = "orb" } = o;
  const left = layout === "frame" ? 104 : 90;
  const width = SLIDE_W - left * 2;

  ctx.fillStyle = theme.background;
  ctx.fillRect(0, 0, SLIDE_W, SLIDE_H);

  drawDecor(ctx, o);

  ctx.fillStyle = theme.text;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";

  // Shrink title until it fits comfortably
  let size = index ? 94 : 118;
  let lines: string[] = [];
  for (; size >= 40; size -= 6) {
    ctx.font = `700 ${size}px ${o.displayFont}`;
    lines = wrap(ctx, slide.title, width);
    const fits = lines.every((line) => ctx.measureText(line).width <= width);
    if (fits && lines.length * size <= 540) break;
  }

  let y = index ? (layout === "split" ? 260 : 210) : layout === "split" ? 440 : 490;
  for (const line of lines) {
    ctx.fillText(line, left, y);
    y += size * 1.08;
  }

  y += 38;
  ctx.font = `500 46px ${o.bodyFont}`;
  for (const line of wrap(ctx, slide.body, width)) {
    if (y > 1130) break;
    ctx.fillText(line, left, y);
    y += 64;
  }

  ctx.font = `600 34px ${o.bodyFont}`;
  ctx.fillText(o.author, left, 1220);
  ctx.textAlign = "right";
  ctx.fillText(`${index + 1} / ${o.total}`, SLIDE_W - left, 1220);
}

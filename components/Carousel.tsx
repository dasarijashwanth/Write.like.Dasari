"use client";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ProModal } from "@/components/ProModal";
import { askAI, messageOf } from "@/lib/ai";
import { postToSlides } from "@/lib/postToSlides";
import type { SlideDensity } from "@/lib/postToSlides";
import {
  drawSlide,
  LAYOUTS,
  newId,
  SAMPLE_SLIDES,
  SLIDE_H,
  SLIDE_W,
  TEMPLATE_CATEGORIES,
  TEMPLATES,
  THEME_CATEGORIES,
  THEMES,
} from "@/lib/slides";
import type { CarouselTemplate, LayoutId, Slide, SlideKind, TemplateCategory, ThemeCategory } from "@/lib/slides";
import { STUDIO_KEY, useStored } from "@/lib/useStored";

function TemplateThumb({
  tpl,
  author,
  displayFont,
  bodyFont,
}: {
  tpl: CarouselTemplate;
  author: string;
  displayFont: string;
  bodyFont: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const tplTheme = THEMES.find((t) => t.name === tpl.themeName) ?? THEMES[0];

  useEffect(() => {
    if (!ref.current) return;
    drawSlide(ref.current, {
      slide: { id: tpl.id, ...tpl.slides[0] },
      index: 0,
      total: tpl.slides.length,
      theme: tplTheme,
      layout: tpl.layout,
      author,
      displayFont,
      bodyFont,
    });
  }, [tpl, tplTheme, author, displayFont, bodyFont]);

  return (
    <canvas
      ref={ref}
      width={SLIDE_W}
      height={SLIDE_H}
      className="tpl-thumb"
      aria-label={`Preview of ${tpl.name} cover slide`}
    />
  );
}

export function Carousel() {
  const [slides, setSlides] = useStored<Slide[]>("wld-slides", SAMPLE_SLIDES);
  const [themeIndex, setThemeIndex] = useStored("wld-slide-theme", 0);
  const [layout, setLayout] = useStored<LayoutId>("wld-slide-layout", "orb");
  const [author, setAuthor] = useStored("wld-slide-author", "Your name");
  const [showProgress, setShowProgress] = useStored("wld-slide-progress", true);
  const [density, setDensity] = useState<SlideDensity>("auto");
  const [themeCat, setThemeCat] = useState<"All" | ThemeCategory>("All");
  const [tplCat, setTplCat] = useState<"All" | TemplateCategory>("All");
  const [postDraft, setPostDraft] = useState("");
  const [selected, setSelected] = useState(0);
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState("");
  const [showPro, setShowPro] = useState(false);
  const [status, setStatus] = useState("Slides are 1080 by 1350. Upload the PDF as a LinkedIn document post.");
  const [fonts, setFonts] = useState({ display: "sans-serif", body: "sans-serif" });
  const rail = useRef<HTMLDivElement>(null);

  const at = Math.min(selected, slides.length - 1);
  const slide = slides[at];
  const theme = THEMES[themeIndex] ?? THEMES[0];

  useEffect(() => {
    let live = true;
    const style = getComputedStyle(document.documentElement);
    const display = style.getPropertyValue("--font-display").trim() || "sans-serif";
    const body = style.getPropertyValue("--font-body").trim() || "sans-serif";
    Promise.all([
      document.fonts.load(`700 90px ${display}`),
      document.fonts.load(`500 46px ${body}`),
      document.fonts.load(`600 34px ${body}`),
    ])
      .catch(() => undefined)
      .then(() => {
        if (live) setFonts({ display, body });
      });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    rail.current?.querySelectorAll("canvas").forEach((canvas, index) => {
      if (slides[index]) {
        drawSlide(canvas, {
          slide: slides[index],
          index,
          total: slides.length,
          theme,
          layout,
          author,
          displayFont: fonts.display,
          bodyFont: fonts.body,
          showProgress,
        });
      }
    });
  }, [slides, theme, layout, author, fonts, showProgress]);

  useEffect(() => {
    const box = rail.current;
    const card = box?.querySelectorAll("canvas")[at];
    if (box && card) {
      box.scrollTo({ left: card.offsetLeft - box.offsetLeft - (box.clientWidth - card.clientWidth) / 2 });
    }
  }, [at, slides.length]);

  const select = (index: number) => setSelected(Math.max(0, Math.min(slides.length - 1, index)));
  const edit = (patch: Partial<Slide>) => setSlides(slides.map((item, i) => (i === at ? { ...item, ...patch } : item)));

  function add() {
    setSlides([...slides.slice(0, at + 1), { id: newId(), title: "New slide", body: "One point, one line of proof." }, ...slides.slice(at + 1)]);
    setSelected(at + 1);
  }

  function duplicate() {
    setSlides([...slides.slice(0, at + 1), { ...slide, id: newId() }, ...slides.slice(at + 1)]);
    setSelected(at + 1);
  }

  function remove() {
    if (slides.length < 2) return;
    setSlides(slides.filter((_, i) => i !== at));
    setSelected(Math.max(0, at - 1));
  }

  function move(by: number) {
    const to = at + by;
    if (to < 0 || to >= slides.length) return;
    const next = [...slides];
    [next[at], next[to]] = [next[to], next[at]];
    setSlides(next);
    setSelected(to);
  }

  function convertPost(source: string, mode: SlideDensity = density) {
    const clean = source.trim();
    if (!clean) return setStatus("Paste a post first to turn it into slides.");
    const next = postToSlides(clean, mode);
    setSlides(next);
    setSelected(0);
    setStatus(`Auto-built ${next.length} ${next.length === 1 ? "slide" : "slides"} (${mode} pacing) with zero AI.`);
  }

  function loadFromStudio() {
    try {
      const saved = localStorage.getItem(STUDIO_KEY);
      const text = saved ? String(JSON.parse(saved)) : "";
      if (!text.trim()) return setStatus("No draft found in Post Studio yet.");
      setPostDraft(text);
      convertPost(text);
    } catch {
      setStatus("Could not read your Studio draft.");
    }
  }

  function applyTemplate(tpl: CarouselTemplate) {
    setSlides(tpl.slides.map((item) => ({ ...item, id: newId() })));
    const idx = THEMES.findIndex((t) => t.name === tpl.themeName);
    if (idx >= 0) setThemeIndex(idx);
    setLayout(tpl.layout);
    setSelected(0);
    setStatus(`Loaded template "${tpl.name}" (${tpl.themeName} + ${tpl.layout}).`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    select(at + (event.key === "ArrowRight" ? 1 : -1));
  }

  async function write() {
    if (!topic.trim()) return setStatus("Type a topic first.");
    setBusy("ai");
    try {
      const written = (await askAI("carousel", { topic })) as { title: string; body: string }[];
      if (!written.length) throw new Error("No slides came back. Try again.");
      setSlides(written.map((item) => ({ ...item, id: newId() })));
      setSelected(0);
      setStatus("New slides are in. Edit any of them on the right.");
    } catch (error) {
      setStatus(messageOf(error));
    } finally {
      setBusy("");
    }
  }

  function exportCurrentPng() {
    const canvas = rail.current?.querySelectorAll("canvas")[at];
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `carousel-slide-${at + 1}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setStatus(`Downloaded slide ${at + 1} as PNG.`);
  }

  async function exportVideo() {
    if (typeof MediaRecorder === "undefined") {
      setStatus("Slideshow video export is supported in desktop Chrome, Edge, or Firefox.");
      return;
    }
    const mimeType = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find((t) =>
      MediaRecorder.isTypeSupported(t),
    );
    if (!mimeType) {
      setStatus("Your browser does not support WebM video export. Try PNG or PDF instead.");
      return;
    }
    const canvases = Array.from(rail.current?.querySelectorAll("canvas") ?? []);
    if (!canvases.length) return;

    setBusy("video");
    setStatus(`Rendering ${canvases.length}-slide video (${Math.round(canvases.length * 2.4)}s)...`);
    try {
      const stage = document.createElement("canvas");
      stage.width = SLIDE_W;
      stage.height = SLIDE_H;
      const ctx = stage.getContext("2d");
      if (!ctx) throw new Error("No canvas context");

      const stream = stage.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 3_500_000 });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const done = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
      });

      recorder.start();
      const holdMs = 2000;
      const fadeMs = 400;
      const waitFrame = () => new Promise((r) => requestAnimationFrame(r));

      for (let i = 0; i < canvases.length; i++) {
        const current = canvases[i];
        ctx.drawImage(current, 0, 0);
        const holdEnd = performance.now() + holdMs;
        while (performance.now() < holdEnd) await waitFrame();

        if (i < canvases.length - 1) {
          const next = canvases[i + 1];
          const fadeStart = performance.now();
          while (true) {
            const p = Math.min(1, (performance.now() - fadeStart) / fadeMs);
            ctx.globalAlpha = 1;
            ctx.drawImage(current, 0, 0);
            ctx.globalAlpha = p;
            ctx.drawImage(next, 0, 0);
            ctx.globalAlpha = 1;
            if (p >= 1) break;
            await waitFrame();
          }
        }
      }

      recorder.stop();
      const blob = await done;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = "carousel-slideshow.webm";
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setStatus("Slideshow video downloaded (carousel-slideshow.webm).");
    } catch {
      setStatus("Video export failed in this browser. Try PDF or PNG instead.");
    } finally {
      setBusy("");
    }
  }

  async function exportPdf() {
    setBusy("pdf");
    setStatus("Building the PDF...");
    try {
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ unit: "px", format: [SLIDE_W, SLIDE_H], hotfixes: ["px_scaling"] });
      rail.current?.querySelectorAll("canvas").forEach((canvas, i) => {
        if (i) pdf.addPage([SLIDE_W, SLIDE_H]);
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, SLIDE_W, SLIDE_H);
      });
      pdf.save("carousel.pdf");
      setStatus("PDF ready. Upload it to LinkedIn as a document.");
    } catch {
      setStatus("The PDF couldn’t be made. Try again.");
    } finally {
      setBusy("");
    }
  }

  const visibleThemes = THEMES.map((item, idx) => ({ item, idx })).filter(
    ({ item }) => themeCat === "All" || item.category === themeCat,
  );
  const visibleTemplates = TEMPLATES.filter(
    (tpl) => tplCat === "All" || tpl.category === tplCat,
  );

  return (
    <div className="page">
      <section className="band car">
        <div className="row spread">
          <h1>Carousel maker</h1>
          <div className="row">
            <button type="button" className="btn line mini-btn" onClick={() => select(at - 1)}>Previous</button>
            <button type="button" className="btn line mini-btn" onClick={() => select(at + 1)}>Next</button>
            <button type="button" className="btn line mini-btn" onClick={exportCurrentPng}>PNG slide</button>
            <button type="button" className="btn line mini-btn" disabled={busy !== ""} onClick={exportVideo}>
              {busy === "video" ? "Rendering..." : "Export video"}
            </button>
            <button type="button" className="btn mini-btn" disabled={busy !== ""} onClick={exportPdf}>Export PDF</button>
          </div>
        </div>
        <p className="note gap-top" role="status">{status}</p>

        <div className="car-studio gap-top">
          {/* LEFT SIDEBAR: Layouts & Color themes right next to the live slides */}
          <aside className="car-sidebar">
            <div className="car-panel">
              <h3>Layout design ({LAYOUTS.length})</h3>
              <div className="layout-grid">
                {LAYOUTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={layout === item.id ? "layout-pill on" : "layout-pill"}
                    aria-pressed={layout === item.id}
                    onClick={() => setLayout(item.id)}
                  >
                    <b>{item.name}</b>
                    <small>{item.hint}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="car-panel">
              <h3>Color themes ({THEMES.length})</h3>
              <div className="cat-tabs compact" role="tablist" aria-label="Theme categories">
                {(["All", ...THEME_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={themeCat === cat}
                    className={themeCat === cat ? "cat-tab on" : "cat-tab"}
                    onClick={() => setThemeCat(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="sw-grid">
                {visibleThemes.map(({ item, idx }) => (
                  <button
                    key={item.name}
                    type="button"
                    className={item === theme ? "sw-card on" : "sw-card"}
                    aria-pressed={item === theme}
                    onClick={() => setThemeIndex(idx)}
                  >
                    <span
                      className="sw-dot"
                      style={{ background: `linear-gradient(135deg, ${item.background} 62%, ${item.accent} 62%)` }}
                    />
                    <small>{item.name}</small>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* RIGHT MAIN: Live preview rail + paste full post + active slide editor */}
          <div className="car-main">
            <div
              className="rail"
              ref={rail}
              tabIndex={0}
              role="group"
              aria-label="Slides, use the arrow keys to move"
              onKeyDown={onKeyDown}
            >
              {slides.map((item, i) => (
                <canvas
                  key={item.id}
                  width={SLIDE_W}
                  height={SLIDE_H}
                  role="img"
                  className={i === at ? "on" : ""}
                  aria-label={`Slide ${i + 1}: ${item.title}. ${item.body}`}
                  onClick={() => setSelected(i)}
                />
              ))}
            </div>

            <div className="two-col gap-top">
              <div className="car-panel">
                <div className="row spread">
                  <h3>Paste a post to build slides</h3>
                  <button type="button" className="link-btn" onClick={loadFromStudio}>Use Studio draft</button>
                </div>
                <textarea
                  rows={5}
                  value={postDraft}
                  onChange={(e) => setPostDraft(e.target.value)}
                  placeholder={"Paste any Studio or LinkedIn post here.\n\nShort posts become 1 to 3 slides.\nBullets become numbered visual list cards.\nLong posts split automatically up to 10 slides."}
                />
                <div className="cat-tabs compact" role="group" aria-label="Slide pacing">
                  {([
                    ["auto", "Auto size"],
                    ["compact", "Short (1 to 3)"],
                    ["detailed", "Full (4 to 10)"],
                  ] as const).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      className={density === mode ? "cat-tab on" : "cat-tab"}
                      onClick={() => {
                        setDensity(mode);
                        if (postDraft.trim()) convertPost(postDraft, mode);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button type="button" className="btn" onClick={() => convertPost(postDraft, density)}>
                  Auto-build carousel (free)
                </button>
                <div className="car-ai-row">
                  <input
                    value={topic}
                    placeholder="Or type a topic for Pro AI slides"
                    onChange={(event) => setTopic(event.target.value)}
                  />
                  <button type="button" className="btn line mini-btn" disabled={busy !== ""} onClick={() => setShowPro(true)}>
                    {busy === "ai" ? "Writing..." : "Pro AI"}
                  </button>
                </div>
              </div>

              <div className="car-panel">
                <h3>Slide {at + 1} of {slides.length} (optional tweaks)</h3>
                <label>
                  Slide style
                  <select
                    value={slide.kind ?? (at === 0 ? "cover" : !slide.body.trim() ? "statement" : "content")}
                    onChange={(event) => edit({ kind: event.target.value as SlideKind })}
                  >
                    <option value="cover">Cover slide</option>
                    <option value="statement">Statement / quote card</option>
                    <option value="list">Numbered list card</option>
                    <option value="content">Headline + body</option>
                    <option value="cta">Closing CTA slide</option>
                  </select>
                </label>
                <label>Slide title<input value={slide.title} onChange={(event) => edit({ title: event.target.value })} /></label>
                <label>Slide text<textarea rows={3} value={slide.body} onChange={(event) => edit({ body: event.target.value })} /></label>
                <label>Name on slides<input value={author} onChange={(event) => setAuthor(event.target.value)} /></label>
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={showProgress}
                    onChange={(e) => setShowProgress(e.target.checked)}
                  />
                  <span>Show slide progress bar</span>
                </label>
                <div className="row">
                  <button type="button" className="btn mini-btn" onClick={add}>Add</button>
                  <button type="button" className="btn line mini-btn" onClick={duplicate}>Duplicate</button>
                  <button type="button" className="btn line mini-btn" onClick={() => move(-1)}>Left</button>
                  <button type="button" className="btn line mini-btn" onClick={() => move(1)}>Right</button>
                  <button type="button" className="btn line mini-btn" onClick={remove}>Delete</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band soft">
        <div className="row spread">
          <div>
            <h2>Starter templates ({TEMPLATES.length})</h2>
            <p className="note gap-top">Pick a category and load slides, color theme, and layout in one click.</p>
          </div>
        </div>
        <div className="cat-tabs" role="tablist" aria-label="Template categories">
          {(["All", ...TEMPLATE_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={tplCat === cat}
              className={tplCat === cat ? "cat-tab on" : "cat-tab"}
              onClick={() => setTplCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="tpl-grid">
          {visibleTemplates.map((tpl) => (
            <article key={tpl.id} className="tpl-card">
              <div className="tpl-thumb-wrap" onClick={() => applyTemplate(tpl)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); applyTemplate(tpl); } }}>
                <TemplateThumb
                  tpl={tpl}
                  author={author}
                  displayFont={fonts.display}
                  bodyFont={fonts.body}
                />
                <span className="tpl-count">{tpl.slides.length} slides · {tpl.layout}</span>
              </div>
              <div className="tpl-meta">
                <div className="row spread">
                  <span className="tag">{tpl.category}</span>
                  <span className="note">{tpl.themeName}</span>
                </div>
                <h3>{tpl.name}</h3>
                <p className="note">{tpl.summary}</p>
                <button type="button" className="btn line mini-btn" onClick={() => applyTemplate(tpl)}>
                  Use template
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ProModal
        open={showPro}
        feature="AI carousel builder"
        onClose={() => setShowPro(false)}
        onTryLocal={write}
      />
    </div>
  );
}

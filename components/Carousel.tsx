"use client";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ProModal } from "@/components/ProModal";
import { askAI, messageOf } from "@/lib/ai";
import { drawSlide, newId, SAMPLE_SLIDES, SLIDE_H, SLIDE_W, THEMES } from "@/lib/slides";
import type { Slide } from "@/lib/slides";
import { useStored } from "@/lib/useStored";

export function Carousel() {
  const [slides, setSlides] = useStored<Slide[]>("wld-slides", SAMPLE_SLIDES);
  const [themeIndex, setThemeIndex] = useStored("wld-slide-theme", 0);
  const [author, setAuthor] = useStored("wld-slide-author", "Your name");
  const [selected, setSelected] = useState(0);
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState("");
  const [showPro, setShowPro] = useState(false);
  const [status, setStatus] = useState("Slides are 1080 by 1350. Upload the PDF as a document post.");
  const [fonts, setFonts] = useState({ display: "sans-serif", body: "sans-serif" });
  const rail = useRef<HTMLDivElement>(null);

  const at = Math.min(selected, slides.length - 1);
  const slide = slides[at];
  const theme = THEMES[themeIndex] ?? THEMES[0];

  // Canvas needs the real font names and has to wait until the fonts have loaded.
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
      .then(() => { if (live) setFonts({ display, body }); });
    return () => { live = false; };
  }, []);

  useEffect(() => {
    rail.current?.querySelectorAll("canvas").forEach((canvas, index) => {
      if (slides[index]) {
        drawSlide(canvas, { slide: slides[index], index, total: slides.length, theme, author, displayFont: fonts.display, bodyFont: fonts.body });
      }
    });
  }, [slides, theme, author, fonts]);

  useEffect(() => {
    const box = rail.current;
    const card = box?.querySelectorAll("canvas")[at];
    if (box && card) box.scrollTo({ left: card.offsetLeft - box.offsetLeft - (box.clientWidth - card.clientWidth) / 2 });
  }, [at, slides.length]);

  const select = (index: number) => setSelected(Math.max(0, Math.min(slides.length - 1, index)));
  const edit = (patch: Partial<Slide>) => setSlides(slides.map((item, i) => (i === at ? { ...item, ...patch } : item)));

  function add() {
    setSlides([...slides.slice(0, at + 1), { id: newId(), title: "New slide", body: "One point, one line of proof." }, ...slides.slice(at + 1)]);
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
      setStatus("New slides are in. Edit any of them below.");
    } catch (error) {
      setStatus(messageOf(error));
    } finally {
      setBusy("");
    }
  }

  async function exportPdf() {
    setBusy("pdf");
    setStatus("Building the PDF…");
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

  return (
    <div className="page">
      <section className="band car">
        <div className="row spread">
          <h1>Carousel maker</h1>
          <div className="row">
            <button type="button" className="btn line" onClick={() => select(at - 1)}>Previous</button>
            <button type="button" className="btn line" onClick={() => select(at + 1)}>Next</button>
            <button type="button" className="btn" disabled={busy !== ""} onClick={exportPdf}>Export PDF</button>
          </div>
        </div>
        <div className="rail" ref={rail} tabIndex={0} role="group" aria-label="Slides, use the arrow keys to move" onKeyDown={onKeyDown}>
          {slides.map((item, i) => (
            <canvas key={item.id} width={SLIDE_W} height={SLIDE_H} role="img" className={i === at ? "on" : ""}
              aria-label={`Slide ${i + 1}: ${item.title}. ${item.body}`} onClick={() => setSelected(i)} />
          ))}
        </div>
        <p className="note" role="status">{status}</p>
      </section>

      <section className="band ce">
        <div>
          <h3>Editing slide {at + 1} of {slides.length}</h3>
          <label>Slide title<input value={slide.title} onChange={(event) => edit({ title: event.target.value })} /></label>
          <label>Slide text<textarea rows={4} value={slide.body} onChange={(event) => edit({ body: event.target.value })} /></label>
          <div className="row">
            <button type="button" className="btn" onClick={add}>Add slide after</button>
            <button type="button" className="btn line" onClick={() => move(-1)}>Move left</button>
            <button type="button" className="btn line" onClick={() => move(1)}>Move right</button>
            <button type="button" className="btn line" onClick={remove}>Delete</button>
          </div>
        </div>
        <div>
          <h3>Theme</h3>
          <div className="row">
            {THEMES.map((item, i) => (
              <button key={item.name} type="button" className="sw" aria-label={item.name} aria-pressed={item === theme} onClick={() => setThemeIndex(i)}
                style={{ background: `linear-gradient(135deg, ${item.background} 62%, ${item.accent} 62%)` }} />
            ))}
          </div>
          <label>Name on slides<input value={author} onChange={(event) => setAuthor(event.target.value)} /></label>
          <label>Build from a topic<input value={topic} placeholder="Five lessons from my first year managing" onChange={(event) => setTopic(event.target.value)} /></label>
          <button type="button" className="btn" disabled={busy !== ""} onClick={() => setShowPro(true)}>
            {busy === "ai" ? "Writing slides…" : "Write slides with Pro AI"}
          </button>
          <p className="note">AI slide drafting requires Pro ($9.99/mo) and replaces the slides you have now.</p>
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

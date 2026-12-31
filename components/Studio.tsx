"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { PostActions, PostAuthor } from "@/components/PostParts";
import { ProModal } from "@/components/ProModal";
import { askAI, messageOf } from "@/lib/ai";
import { applyMyStyle, DEFAULT_MY_STYLE, MY_STYLE_KEY } from "@/lib/myStyle";
import type { HookStyle, MyStyle } from "@/lib/myStyle";
import { postToSlides } from "@/lib/postToSlides";
import { cleanPastedText, countStyled, formatForLinkedIn, getTextStats, plainText, STRIKE, toggleList, toggleMark, toggleStyle, UNDERLINE } from "@/lib/unicode";
import { STUDIO_KEY, useStored } from "@/lib/useStored";

type DraftStatus = "Idea" | "Draft" | "Ready" | "Posted";

interface SavedDraft {
  id: string;
  title: string;
  text: string;
  status: DraftStatus;
  updatedAt: string;
}

const DRAFT_STATUSES: DraftStatus[] = ["Idea", "Draft", "Ready", "Posted"];

const LIMIT = 3000;
const SAMPLE = `${toggleStyle("I stopped sending status updates.", "bold")}

Nobody read them. I checked.

Now I send one short note on Friday:

→ What shipped
→ What is stuck
→ What I need from you

Replies went from silence to same-day answers.

What would you cut from your weekly update?

#Leadership #Teamwork`;

const AI_EDITS = [
  ["tighten", "Tighten"],
  ["opening", "Stronger opening"],
  ["grammar", "Fix grammar"],
  ["scan", "Easier to scan"],
];

const SYMBOL_GROUPS: [string, string[]][] = [
  ["Arrows", ["→", "←", "↑", "↓", "↗", "↘", "⇒", "➜", "▸", "›", "↳", "↻"]],
  ["Bullets", ["•", "◦", "▪", "▫", "◆", "◇", "✓", "✔", "✗", "✕", "☐", "☑"]],
  ["Accents", ["★", "☆", "✦", "✧", "·", "│", "┃", "─", "━", "™", "®", "©", "°", "×", "≈"]],
  ["Quotes", ["“", "”", "‘", "’", "«", "»", "「", "」", "⟨", "⟩"]],
];

const EMOJI_GROUPS: [string, string[]][] = [
  ["Pointers & emphasis", ["👉", "👇", "👆", "🔥", "💡", "✨", "⚡", "🎯", "🚀", "📌", "🧵", "✅", "❌", "⚠️", "⭐"]],
  ["Work & tech", ["💼", "📈", "📊", "🛠️", "🧠", "📝", "💻", "🤖", "⏱️", "📅", "🏆", "💰", "🤝", "📣", "🔍"]],
  ["People & tone", ["👏", "🙌", "❤️", "🙏", "😊", "😅", "🤔", "👀", "💯", "🎉", "☕", "👋", "💪", "🫡", "🫶"]],
];

interface Snapshot { text: string; start: number; end: number }

function getChecks(text: string): [boolean, string][] {
  const plain = plainText(text.replace(/[\u2800\u200B]/g, ""));
  const opening = plain.trim().split("\n")[0].length;
  const tags = (plain.match(/#[\p{L}\d_]+/gu) ?? []).length;
  const letters = (plain.match(/[a-z\d]/gi) ?? []).length || 1;
  const styledOk = countStyled(text) / letters < 0.35;
  const longParagraph = plain.split("\n").some((line) => line.length > 280);
  const { linkedInChars } = getTextStats(text);
  return [
    [opening > 0 && opening <= 80, opening === 0 ? "Add an opening line." : opening <= 80 ? "Opening line is short enough to read at a glance." : `Opening line is ${opening} characters. Try under 80.`],
    [tags <= 5, tags <= 5 ? `${tags} hashtag${tags === 1 ? "" : "s"}, which looks tidy.` : `${tags} hashtags. Consider five or fewer.`],
    [styledOk, styledOk ? "Styled text is used sparingly." : "A lot of styled text. Screen readers may struggle with it."],
    [!longParagraph, longParagraph ? "One paragraph runs long. Break it up for phones." : "Paragraphs are phone friendly."],
    [linkedInChars <= LIMIT, linkedInChars <= LIMIT ? "Fits the post limit." : `${linkedInChars - LIMIT} characters over the limit.`],
  ];
}

export function Studio() {
  const router = useRouter();
  const [text, setText, ready] = useStored(STUDIO_KEY, SAMPLE);
  const [drafts, setDrafts] = useStored<SavedDraft[]>("wld-drafts", []);
  const [draftsOpen, setDraftsOpen] = useState(false);
  const [draftStatus, setDraftStatus] = useState<DraftStatus>("Draft");
  const [name, setName] = useStored("wld-name", "Your name");
  const [headline, setHeadline] = useStored("wld-headline", "Your headline goes here");
  const [myStyle, setMyStyle] = useStored<MyStyle>(MY_STYLE_KEY, DEFAULT_MY_STYLE);
  const [styleOpen, setStyleOpen] = useState(false);
  const [picker, setPicker] = useState<"symbols" | "emoji" | null>(null);
  const [previewMode, setPreviewMode] = useState<"desktop" | "phone" | "profile">("desktop");
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [status, setStatus] = useState("AI edits require Pro ($9.99/mo). Undo brings your version back.");

  const box = useRef<HTMLTextAreaElement>(null);
  const history = useRef<{ items: Snapshot[]; at: number }>({ items: [{ text: SAMPLE, start: 0, end: 0 }], at: 0 });
  const selection = useRef<[number, number] | null>(null);
  const lastTyped = useRef(0);

  // Undo should not go back past the draft that was loaded.
  useEffect(() => {
    if (ready && box.current) history.current = { items: [{ text: box.current.value, start: 0, end: 0 }], at: 0 };
  }, [ready]);

  // React resets the cursor when the value changes, so put the selection back.
  useLayoutEffect(() => {
    if (!selection.current || !box.current) return;
    box.current.focus();
    box.current.setSelectionRange(...selection.current);
    selection.current = null;
  }, [text]);

  function remember(value: string, start = 0, end = 0) {
    const h = history.current;
    if (h.items[h.at].text === value) return;
    h.items = [...h.items.slice(0, h.at + 1), { text: value, start, end }].slice(-200);
    h.at = h.items.length - 1;
  }

  function change(value: string, start: number, end: number) {
    if (value === text) return;
    remember(text, box.current?.selectionStart, box.current?.selectionEnd);
    remember(value, start, end);
    selection.current = [start, end];
    setText(value);
  }

  function travel(by: number) {
    remember(text, box.current?.selectionStart, box.current?.selectionEnd);
    const h = history.current;
    h.at = Math.max(0, Math.min(h.items.length - 1, h.at + by));
    const { text: value, start, end } = h.items[h.at];
    if (value === text) return;
    selection.current = [start, end];
    setText(value);
  }

  /** Changes the selected text, or the current line when nothing is selected. */
  function transform(fn: (part: string) => string, wholeLines = false) {
    const el = box.current;
    if (!el) return;
    let start = el.selectionStart;
    let end = el.selectionEnd;
    if (start === end || wholeLines) {
      start = start === 0 ? 0 : text.lastIndexOf("\n", start - 1) + 1;
      const next = text.indexOf("\n", end);
      end = next < 0 ? text.length : next;
    }
    const part = fn(text.slice(start, end));
    change(text.slice(0, start) + part + text.slice(end), start, start + part.length);
  }

  function insert(symbol: string) {
    const el = box.current;
    if (!el) return;
    const at = el.selectionStart + symbol.length;
    change(text.slice(0, el.selectionStart) + symbol + text.slice(el.selectionEnd), at, at);
  }

  const bold = () => transform((t) => toggleStyle(t, "bold"));
  const italic = () => transform((t) => toggleStyle(t, "italic"));
  const underline = () => transform((t) => toggleMark(t, UNDERLINE));

  const toolbar: [string, string, () => void][] = [
    ["𝗕", "Bold", bold],
    ["𝘐", "Italic", italic],
    ["𝘽𝙄", "Bold italic", () => transform((t) => toggleStyle(t, "boldItalic"))],
    ["U̲", "Underline", underline],
    ["S̶", "Strikethrough", () => transform((t) => toggleMark(t, STRIKE))],
    ["𝐒𝐞", "Serif bold", () => transform((t) => toggleStyle(t, "serif"))],
    ["𝓢𝓬", "Script", () => transform((t) => toggleStyle(t, "script"))],
    ["𝕆𝕦", "Outline", () => transform((t) => toggleStyle(t, "outline"))],
    ["𝙼𝚘", "Monospace", () => transform((t) => toggleStyle(t, "mono"))],
    ["Ｗ", "Wide", () => transform((t) => toggleStyle(t, "wide"))],
    ["• List", "Bullet list", () => transform((t) => toggleList(t, () => "• "), true)],
    ["1. List", "Numbered list", () => transform((t) => toggleList(t, (n) => `${n}. `), true)],
    ["→ List", "Arrow list", () => transform((t) => toggleList(t, () => "→ "), true)],
    ["✓ List", "Check list", () => transform((t) => toggleList(t, () => "✓ "), true)],
    ["★", "Insert star", () => insert("★")],
    ["↓", "Insert down arrow", () => insert("↓")],
    ["Plain", "Remove styling", () => transform(plainText)],
    ["Undo", "Undo", () => travel(-1)],
    ["Redo", "Redo", () => travel(1)],
  ];

  function onType(event: ChangeEvent<HTMLTextAreaElement>) {
    // Group quick typing into one undo step.
    const now = Date.now();
    if (now - lastTyped.current > 600) remember(text);
    lastTyped.current = now;
    setText(event.target.value);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const key = event.key.toLowerCase();
    const actions: Record<string, () => void> = {
      b: bold,
      i: italic,
      u: underline,
      y: () => travel(1),
      z: () => travel(event.shiftKey ? 1 : -1),
    };
    if (!Object.hasOwn(actions, key)) return;
    event.preventDefault();
    actions[key]();
  }

  async function rewrite(action: string) {
    if (!text.trim()) return setStatus("Write something first.");
    setBusy(true);
    setStatus("Rewriting…");
    try {
      const result = String(await askAI("edit", {
        action,
        text: plainText(text),
        styleNote: myStyle.enabled ? myStyle.voiceNote : "",
      }));
      change(result, 0, 0);
      setStatus("Done. Styling was removed; press Undo to go back.");
    } catch (error) {
      setStatus(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  function saveDraft() {
    const clean = text.trim();
    if (!clean) return setStatus("Write something before saving a draft.");
    const title = plainText(clean).split("\n")[0].slice(0, 48) || "Untitled draft";
    const entry: SavedDraft = {
      id: `${Date.now()}`,
      title,
      text,
      status: draftStatus,
      updatedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    };
    setDrafts((cur) => [entry, ...cur].slice(0, 30));
    setDraftsOpen(true);
    setStatus(`Saved "${title}" to your drafts library.`);
  }

  function loadDraft(item: SavedDraft) {
    change(item.text, 0, 0);
    setDraftStatus(item.status);
    setStatus(`Loaded "${item.title}".`);
  }

  function updateDraftStatus(id: string, nextStatus: DraftStatus) {
    setDrafts((cur) => cur.map((d) => (d.id === id ? { ...d, status: nextStatus } : d)));
  }

  function deleteDraft(id: string) {
    setDrafts((cur) => cur.filter((d) => d.id !== id));
  }

  function cleanPaste() {
    const cleaned = cleanPastedText(text);
    change(cleaned, 0, 0);
    setStatus("Cleaned invisible spacers, trailing spaces, and extra blank lines.");
  }

  function sendToCarousel() {
    if (!finalPost.trim()) return setStatus("Write a post first to convert it into slides.");
    try {
      const slides = postToSlides(finalPost);
      localStorage.setItem("wld-slides", JSON.stringify(slides));
      router.push("/carousel");
    } catch {
      setStatus("Could not open carousel maker. Try again.");
    }
  }

  const finalPost = applyMyStyle(text, myStyle);
  const copyReady = formatForLinkedIn(finalPost);
  const stats = getTextStats(copyReady);

  return (
    <section className="page band st">
      <div>
        <h1>Post studio</h1>
        <div className="style-bar gap-top">
          <label className="check-row">
            <input
              type="checkbox"
              checked={myStyle.enabled}
              onChange={(event) => setMyStyle((cur) => ({ ...cur, enabled: event.target.checked }))}
            />
            <span><b>Use My style</b> <span className="note">(auto-applies hook, bullets, signature & tags)</span></span>
          </label>
          <div className="row">
            <button type="button" className="link-btn" onClick={() => setDraftsOpen((cur) => !cur)}>
              {draftsOpen ? "Hide drafts" : `Drafts (${drafts.length})`}
            </button>
            <button type="button" className="link-btn" onClick={() => setStyleOpen((cur) => !cur)}>
              {styleOpen ? "Hide style" : "Edit My style"}
            </button>
          </div>
        </div>

        {draftsOpen && (
          <div className="style-drawer" data-lenis-prevent>
            <div className="row spread">
              <b>Saved drafts ({drafts.length})</b>
              <div className="row">
                <select
                  aria-label="Draft status"
                  className="draft-select"
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value as DraftStatus)}
                >
                  {DRAFT_STATUSES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
                <button type="button" className="btn mini-btn" onClick={saveDraft}>
                  Save current
                </button>
              </div>
            </div>
            {drafts.length === 0 ? (
              <p className="note">No saved drafts yet. Click Save current to store snapshots in your browser.</p>
            ) : (
              <div className="draft-list">
                {drafts.map((item) => (
                  <div key={item.id} className="draft-item">
                    <button type="button" className="draft-open" onClick={() => loadDraft(item)}>
                      <b>{item.title}</b>
                      <small className="note">{item.updatedAt}</small>
                    </button>
                    <div className="row">
                      <select
                        aria-label={`Status for ${item.title}`}
                        className="draft-select"
                        value={item.status}
                        onChange={(e) => updateDraftStatus(item.id, e.target.value as DraftStatus)}
                      >
                        {DRAFT_STATUSES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                      <button type="button" className="link-btn" onClick={() => deleteDraft(item.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {styleOpen && (
          <div className="style-drawer" data-lenis-prevent>
            <div className="row spread">
              <b>My style (auto-saved in this browser)</b>
              <span className="note">{myStyle.enabled ? "Active" : "Off"}</span>
            </div>
            <div className="two-col">
              <label>
                Hook line style
                <select
                  value={myStyle.hookStyle}
                  onChange={(e) => setMyStyle((cur) => ({ ...cur, hookStyle: e.target.value as HookStyle }))}
                >
                  <option value="none">Plain (no style)</option>
                  <option value="bold">Bold (𝗕)</option>
                  <option value="italic">Italic (𝘐)</option>
                  <option value="boldItalic">Bold italic (𝘽𝙄)</option>
                  <option value="serif">Serif bold (𝐒𝐞)</option>
                </select>
              </label>
              <label>
                Preferred list bullet
                <select
                  value={myStyle.bullet}
                  onChange={(e) => setMyStyle((cur) => ({ ...cur, bullet: e.target.value as MyStyle["bullet"] }))}
                >
                  <option value="">Keep as typed</option>
                  <option value="→ ">Arrow (→)</option>
                  <option value="• ">Bullet (•)</option>
                  <option value="✓ ">Check (✓)</option>
                </select>
              </label>
            </div>
            <label>
              Signature / sign-off (multi-line, appended to every post)
              <textarea
                rows={3}
                value={myStyle.signature}
                onChange={(e) => setMyStyle((cur) => ({ ...cur, signature: e.target.value }))}
                placeholder={"e.g.\nDasari\nFollow for practical AI & design notes."}
              />
            </label>
            <label>
              Default hashtags
              <input
                value={myStyle.hashtags}
                onChange={(e) => setMyStyle((cur) => ({ ...cur, hashtags: e.target.value }))}
                placeholder="e.g. #AI #ProductDesign"
              />
            </label>
            <label>
              Voice note for AI drafts & edits
              <textarea
                rows={2}
                value={myStyle.voiceNote}
                onChange={(e) => setMyStyle((cur) => ({ ...cur, voiceNote: e.target.value }))}
                placeholder="e.g. Short punchy sentences, plain words, no hype."
              />
            </label>
          </div>
        )}

        <div className="ed">
          <div className="tb" role="toolbar" aria-label="Formatting" onMouseDown={(event) => event.preventDefault()}>
            {toolbar.map(([label, title, run]) => (
              <button key={title} type="button" title={title} aria-label={title} disabled={busy} onClick={run}>{label}</button>
            ))}
            <button
              type="button"
              className={picker === "symbols" ? "tb-pick on" : "tb-pick"}
              aria-expanded={picker === "symbols"}
              aria-label="Insert symbol"
              disabled={busy}
              onClick={() => setPicker((cur) => (cur === "symbols" ? null : "symbols"))}
            >
              Ω Symbols
            </button>
            <button
              type="button"
              className={picker === "emoji" ? "tb-pick on" : "tb-pick"}
              aria-expanded={picker === "emoji"}
              aria-label="Insert emoji"
              disabled={busy}
              onClick={() => setPicker((cur) => (cur === "emoji" ? null : "emoji"))}
            >
              ☺ Emoji
            </button>
          </div>
          {picker && (
            <div
              className="picker-panel"
              data-lenis-prevent
              role="region"
              aria-label={picker === "symbols" ? "Symbols picker" : "Emoji picker"}
              onMouseDown={(event) => event.preventDefault()}
            >
              <div className="row spread">
                <b>{picker === "symbols" ? "Insert symbol" : "Insert emoji"}</b>
                <button type="button" className="link-btn" onClick={() => setPicker(null)}>Close</button>
              </div>
              {(picker === "symbols" ? SYMBOL_GROUPS : EMOJI_GROUPS).map(([group, items]) => (
                <div key={group} className="picker-group">
                  <span className="note">{group}</span>
                  <div className="picker-grid">
                    {items.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className="picker-item"
                        aria-label={`Insert ${item}`}
                        onClick={() => insert(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          <textarea
            ref={box}
            className="ta"
            data-lenis-prevent
            aria-label="Post text"
            value={text}
            readOnly={busy}
            onChange={onType}
            onKeyDown={onKeyDown}
          />
          <div className={stats.linkedInChars > LIMIT ? "meter over" : "meter"}>
            <i style={{ width: `${Math.min(100, (stats.linkedInChars / LIMIT) * 100)}%` }} />
          </div>
          <div className="foot">
            <span className="note">
              {stats.linkedInChars.toLocaleString("en-US")} of 3,000 LinkedIn chars
              {stats.styledExtra > 0 ? ` (${stats.visibleChars.toLocaleString("en-US")} visible)` : ""}
              , {stats.words} words, {stats.readSeconds} s read
              {ready ? " · Auto-saved" : ""}
            </span>
            <div className="row">
              <button type="button" className="btn line" disabled={busy} onClick={cleanPaste}>Clean paste</button>
              <button type="button" className="btn line" disabled={busy} onClick={saveDraft}>Save draft</button>
              <button type="button" className="btn line" disabled={busy} onClick={sendToCarousel}>Turn into carousel</button>
              <button type="button" className="btn line" disabled={busy} onClick={() => change("", 0, 0)}>Clear</button>
              <CopyButton text={finalPost} label="Copy post" linkedInSpacing />
            </div>
          </div>
        </div>
        <div className="row spread ai-title">
          <h3>Edit with AI</h3>
          <span className="tag">Pro · $9.99/mo</span>
        </div>
        <div className="row">
          {AI_EDITS.map(([action, label]) => (
            <button
              key={action}
              type="button"
              className="btn line"
              disabled={busy}
              onClick={() => setPendingAction(action)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="note gap-top" role="status">{status}</p>
        <ProModal
          open={pendingAction !== null}
          feature="Studio AI edits"
          onClose={() => setPendingAction(null)}
          onTryLocal={() => {
            if (pendingAction) rewrite(pendingAction);
          }}
        />
      </div>

      <div>
        <div className={previewMode === "phone" ? "pv phone" : "pv"}>
          <div className="row spread">
            <h3>Live preview</h3>
            <div className="seg">
              <button type="button" aria-pressed={previewMode === "desktop"} onClick={() => setPreviewMode("desktop")}>Desktop</button>
              <button type="button" aria-pressed={previewMode === "phone"} onClick={() => setPreviewMode("phone")}>Phone</button>
              <button type="button" aria-pressed={previewMode === "profile"} onClick={() => setPreviewMode("profile")}>Profile</button>
            </div>
          </div>
          {previewMode === "profile" ? (
            <div className="profile-mock">
              <div className="profile-banner" aria-hidden="true">
                <span>{headline ? headline.slice(0, 44) : "Your brand statement"}</span>
              </div>
              <div className="profile-body">
                <div className="profile-avatar" aria-hidden="true" />
                <div className="profile-info">
                  <b>{name || "Your name"}</b>
                  <p>{headline || "Your headline goes here"}</p>
                  <small>500+ connections</small>
                </div>
                <div className="profile-actions" aria-hidden="true">
                  <span className="p-primary">Open to</span>
                  <span className="p-outline">Add section</span>
                  <span className="p-outline">Resources</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="post li-post">
              <PostAuthor name={name} headline={headline} />
              <div className={expanded ? "txt li-txt" : "txt li-txt cut"}>
                {finalPost
                  ? finalPost.split(/(#[\p{L}\d_]+)/u).map((part, i) => (i % 2 ? <u key={i}>{part}</u> : part))
                  : "Your post appears here"}
              </div>
              <div className="li-more-wrap">
                <button type="button" className="more li-more" onClick={() => setExpanded(!expanded)}>
                  {expanded ? "…less" : "…more"}
                </button>
              </div>
              <PostActions interactive />
            </div>
          )}
          <p className="note gap-top">
            {previewMode === "profile"
              ? "Banner and headline preview. Build a downloadable 1584 × 396 PNG in Background banner library."
              : "The fold is approximate. LinkedIn changes it by device."}
          </p>
        </div>
        <ul className="checks">
          {getChecks(copyReady).map(([good, message], i) => (
            <li key={i}>
              <svg viewBox="0 0 20 20" role="img" aria-label={good ? "Good" : "Check"}>
                <circle cx="10" cy="10" r="10" fill={good ? "#a83e55" : "#ffd866"} />
                <path d={good ? "M5.5 10.5l3 3 6-7" : "M10 5v6M10 14.5v.1"} fill="none" stroke={good ? "#fff" : "#3b2420"} strokeWidth="2.2" strokeLinecap="round" />
              </svg>
              {message}
            </li>
          ))}
        </ul>
        <div className="stack">
          <label>Name in preview<input value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label>Headline in preview<input value={headline} onChange={(event) => setHeadline(event.target.value)} /></label>
        </div>
      </div>
    </section>
  );
}

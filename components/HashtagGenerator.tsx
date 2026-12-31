"use client";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { generateHashtags } from "@/lib/hashtags";
import { sendToStudio, STUDIO_KEY, useStored } from "@/lib/useStored";

const SAMPLE = `Three things I learned moving our team reporting from messy spreadsheets to a live dashboard.

Before, someone spent four hours every Monday copying numbers between tabs.
Now product and marketing read the same live metrics in five minutes.

Simple internal automation beats shiny tools nobody updates.`;

export function HashtagGenerator() {
  const router = useRouter();
  const [text, setText] = useStored("wld-hashtags-input", SAMPLE);

  const result = useMemo(() => generateHashtags(text), [text]);

  const groups: { title: string; hint: string; tags: string[] }[] = [
    {
      title: "Recommended mix (ready to paste)",
      hint: "Balanced combo of broad, niche, and specific tags.",
      tags: result.recommended,
    },
    {
      title: "Broad tags",
      hint: "High-level topics for wider discovery.",
      tags: result.broad,
    },
    {
      title: "Niche tags",
      hint: "Focused keywords pulled straight from your post.",
      tags: result.niche,
    },
    {
      title: "Specific tags",
      hint: "Two-word phrases matching your exact angle.",
      tags: result.specific,
    },
  ];

  function loadFromStudio() {
    try {
      const saved = localStorage.getItem(STUDIO_KEY);
      const studioText = saved ? String(JSON.parse(saved)) : "";
      if (studioText.trim()) setText(studioText);
    } catch {
      // Ignore storage read errors.
    }
  }

  function appendToStudio(tagsText: string) {
    sendToStudio(tagsText, true);
    router.push("/studio");
  }

  return (
    <div className="page">
      <section className="gen">
        <div className="gen-form">
          <div className="row spread">
            <h1>Hashtag generator</h1>
            <span className="tag">Free · No API key</span>
          </div>
          <p>
            Paste your LinkedIn post below. Keywords are pulled locally inside your browser to build relevant broad, niche, and specific hashtags instantly.
          </p>

          <div className="stack">
            <div className="row">
              <button type="button" className="btn line mini-btn" onClick={loadFromStudio}>
                Use my Studio draft
              </button>
              <button type="button" className="btn line mini-btn" onClick={() => setText("")}>
                Clear
              </button>
            </div>

            <label>
              Your post
              <textarea
                rows={9}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste your post here to extract keywords and build hashtags..."
              />
            </label>

            {result.keywords.length > 0 && (
              <div>
                <span className="field-label">Detected keywords</span>
                <div className="pill-row" style={{ marginTop: "6px" }}>
                  {result.keywords.map((kw) => (
                    <span key={kw} className="slop-chip">{kw}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div>
          <h2>Suggested hashtags</h2>
          <p className="note gap-top">
            Updates live as you type. Keeping 3 to 5 focused hashtags keeps posts clean and readable.
          </p>

          <div className="out">
            {groups.map((group) => {
              const line = group.tags.join(" ");
              return (
                <article key={group.title}>
                  <div className="row spread">
                    <b>{group.title}</b>
                    <span className="note">{group.tags.length} tags</span>
                  </div>
                  <p className="note gap-top">{group.hint}</p>
                  <p className="tag-output">{line}</p>
                  <div className="row">
                    <CopyButton text={line} label="Copy tags" />
                    <button
                      type="button"
                      className="btn line mini-btn"
                      onClick={() => appendToStudio(line)}
                    >
                      Append to Studio
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="band faq">
        <h2>Questions about hashtags</h2>
        <details open>
          <summary>Does this require Pro or an API key?</summary>
          <p>No. Keyword extraction and hashtag grouping run 100% locally in your browser for free.</p>
        </details>
        <details>
          <summary>How many hashtags should I use on LinkedIn?</summary>
          <p>Stick to 3 to 5 relevant tags at the very bottom of your post. Mix one broad industry tag with a couple of specific tags that match your exact topic.</p>
        </details>
      </section>
    </div>
  );
}

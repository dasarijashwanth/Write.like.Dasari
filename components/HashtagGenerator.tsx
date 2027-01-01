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
  const allLine = result.all.join(" ");
  const topFiveLine = result.all.slice(0, 5).join(" ");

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
            Paste your LinkedIn post below. Keywords are extracted locally inside your browser to generate 20 relevant hashtags in one box.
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
          <div className="row spread">
            <h2>Suggested hashtags</h2>
            <span className="tag">{result.all.length} tags</span>
          </div>
          <p className="note gap-top">
            Updates live as you type. Copy all 20 at once or send them straight into Studio.
          </p>

          <div className="out">
            <article>
              <div className="pill-row" style={{ marginTop: 0 }}>
                {result.all.map((tag) => (
                  <span key={tag} className="slop-chip">{tag}</span>
                ))}
              </div>
              <p className="tag-output">{allLine}</p>
              <div className="row gap-top">
                <CopyButton text={topFiveLine} label="Copy top 5" />
                <CopyButton text={allLine} label="Copy all 20" />
                <button
                  type="button"
                  className="btn line mini-btn"
                  onClick={() => appendToStudio(allLine)}
                >
                  Append to Studio
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="band faq">
        <h2>Questions about hashtags</h2>
        <details open>
          <summary>Does this require Pro or an API key?</summary>
          <p>No. Keyword extraction and hashtag generation run 100% locally in your browser for free.</p>
        </details>
        <details>
          <summary>Should I paste all 20 hashtags on LinkedIn?</summary>
          <p>You can copy all 20 for flexibility or keep the top 3 to 5 most relevant tags inside Studio for a cleaner look.</p>
        </details>
      </section>
    </div>
  );
}

"use client";
import { useState } from "react";
import Link from "next/link";
import { ALL_TOOLS, TOOL_CATEGORIES } from "@/lib/tools";
import type { ToolCategoryId, ToolItem } from "@/lib/tools";

type FilterId = ToolCategoryId | "all" | "ai" | "no-ai";

function ToolCard({ tool }: { tool: ToolItem }) {
  return (
    <Link href={tool.href}>
      <div className="tool-art" aria-hidden="true">
        <span>{tool.art}</span>
      </div>
      <h3>{tool.name}</h3>
      <p>{tool.text}</p>
      {tool.ai && (
        <span className={tool.ai === "required" ? "ai-pill req" : "ai-pill opt"}>
          {tool.ai === "required" ? "Pro · AI API" : "Optional Pro AI"}
        </span>
      )}
    </Link>
  );
}

export function ToolGrid({ mode = "featured" }: { mode?: "featured" | "categorized" }) {
  const [active, setActive] = useState<FilterId>("all");

  if (mode === "featured") {
    const featured = ALL_TOOLS.filter((tool) => tool.featured);
    return (
      <>
        <div className="tools">
          {featured.map((tool) => (
            <ToolCard key={tool.name} tool={tool} />
          ))}
        </div>
        <div className="row gap-top-lg">
          <Link className="btn line" href="/tools">
            Browse all {ALL_TOOLS.length} free tools →
          </Link>
        </div>
      </>
    );
  }

  const aiCount = ALL_TOOLS.filter((t) => Boolean(t.ai)).length;
  const noAiCount = ALL_TOOLS.filter((t) => !t.ai).length;

  const isSpecial = active === "ai" || active === "no-ai";
  const visibleCategories = TOOL_CATEGORIES.filter(
    (category) => active === "all" || active === category.id,
  );

  return (
    <>
      <div className="cat-tabs" role="tablist" aria-label="Tool categories">
        <button
          type="button"
          role="tab"
          aria-selected={active === "all"}
          className={active === "all" ? "cat-tab on" : "cat-tab"}
          onClick={() => setActive("all")}
        >
          All <span>{ALL_TOOLS.length}</span>
        </button>
        {TOOL_CATEGORIES.map((category) => {
          const count = ALL_TOOLS.filter((t) => t.category === category.id).length;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={active === category.id}
              className={active === category.id ? "cat-tab on" : "cat-tab"}
              onClick={() => setActive(category.id)}
            >
              {category.label} <span>{count}</span>
            </button>
          );
        })}
        <button
          type="button"
          role="tab"
          aria-selected={active === "ai"}
          className={active === "ai" ? "cat-tab ai on" : "cat-tab ai"}
          onClick={() => setActive("ai")}
        >
          AI (API key) <span>{aiCount}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={active === "no-ai"}
          className={active === "no-ai" ? "cat-tab on" : "cat-tab"}
          onClick={() => setActive("no-ai")}
        >
          No API key <span>{noAiCount}</span>
        </button>
      </div>

      {isSpecial ? (
        <section className="cat-section">
          <div className="cat-head">
            <div>
              <h2>{active === "ai" ? "AI tools (uses ANTHROPIC_API_KEY)" : "Works without an API key"}</h2>
              <p className="note">
                {active === "ai"
                  ? "4 generators (Post, Hook, Headline, About) use the API key for fresh drafts (with built-in examples when unset). Studio and Carousel work offline and include optional AI buttons."
                  : "All of these tools run completely inside your browser with no API key required."}
              </p>
            </div>
            <span className="tag">{active === "ai" ? `${aiCount} tools` : `${noAiCount} tools`}</span>
          </div>
          <div className="tools">
            {ALL_TOOLS.filter((t) => (active === "ai" ? Boolean(t.ai) : !t.ai)).map((tool) => (
              <ToolCard key={tool.name} tool={tool} />
            ))}
          </div>
        </section>
      ) : (
        visibleCategories.map((category) => {
          const items = ALL_TOOLS.filter((t) => t.category === category.id);
          return (
            <section key={category.id} className="cat-section">
              <div className="cat-head">
                <div>
                  <h2>{category.label}</h2>
                  <p className="note">{category.description}</p>
                </div>
                <span className="tag">{items.length} {items.length === 1 ? "tool" : "tools"}</span>
              </div>
              <div className="tools">
                {items.map((tool) => (
                  <ToolCard key={tool.name} tool={tool} />
                ))}
              </div>
            </section>
          );
        })
      )}
    </>
  );
}

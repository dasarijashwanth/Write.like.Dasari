"use client";
import { useState } from "react";
import Link from "next/link";
import { ALL_TOOLS, TOOL_CATEGORIES } from "@/lib/tools";
import type { ToolCategoryId, ToolItem } from "@/lib/tools";

function ToolCard({ tool }: { tool: ToolItem }) {
  return (
    <Link href={tool.href}>
      <div aria-hidden="true">
        <span>{tool.art}</span>
      </div>
      <h3>{tool.name}</h3>
      <p>{tool.text}</p>
    </Link>
  );
}

export function ToolGrid({ mode = "featured" }: { mode?: "featured" | "categorized" }) {
  const [active, setActive] = useState<ToolCategoryId | "all">("all");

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

  const visibleCategories = TOOL_CATEGORIES.filter(
    (category) => active === "all" || category.id === active,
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
      </div>

      {visibleCategories.map((category) => {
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
      })}
    </>
  );
}

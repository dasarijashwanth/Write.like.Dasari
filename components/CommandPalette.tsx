"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ALL_TOOLS, TOOL_CATEGORIES } from "@/lib/tools";

interface CommandItem {
  label: string;
  sub: string;
  href: string;
  badge?: string;
}

const EXTRA_PAGES: CommandItem[] = [
  { label: "Home", sub: "Main landing page", href: "/" },
  { label: "All tools", sub: `Browse all ${ALL_TOOLS.length} tools by category`, href: "/tools" },
  { label: "Pricing", sub: "Free, Pro ($9.99/mo), and Team ($19.99/mo)", href: "/pricing" },
  { label: "Privacy & Terms", sub: "Data privacy and terms of use", href: "/legal" },
];

export function CommandPalette() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const items = useMemo<CommandItem[]>(() => {
    const catMap = Object.fromEntries(TOOL_CATEGORIES.map((c) => [c.id, c.label]));
    const tools: CommandItem[] = ALL_TOOLS.map((t) => ({
      label: t.name,
      sub: `${catMap[t.category] ?? "Tool"} · ${t.text}`,
      href: t.href,
      badge: t.ai === "required" ? "Pro AI" : t.ai === "optional" ? "Opt AI" : undefined,
    }));
    return [...tools, ...EXTRA_PAGES];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) => item.label.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((cur) => !cur);
      } else if (e.key === "/" && !typing && !open) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpenEvent = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wld:open-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wld:open-palette", onOpenEvent);
    };
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <dialog
      ref={dialogRef}
      className="cmd-modal"
      aria-label="Quick tool search"
      onCancel={() => setOpen(false)}
      onClick={(e) => {
        if (e.target === dialogRef.current) setOpen(false);
      }}
    >
      <div className="cmd-box">
        <div className="cmd-head">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter" && filtered[active]) {
                e.preventDefault();
                go(filtered[active].href);
              }
            }}
            placeholder="Jump to any tool (e.g. hooks, banner, studio)…"
            aria-label="Search tools"
          />
          <button type="button" className="cmd-esc" onClick={() => setOpen(false)}>Esc</button>
        </div>

        <div className="cmd-list" data-lenis-prevent role="listbox">
          {filtered.length === 0 ? (
            <p className="note cmd-empty">No tools match “{query}”.</p>
          ) : (
            filtered.slice(0, 12).map((item, i) => (
              <button
                key={`${item.href}-${item.label}`}
                type="button"
                role="option"
                aria-selected={i === active}
                className={i === active ? "cmd-item on" : "cmd-item"}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(item.href)}
              >
                <div>
                  <b>{item.label}</b>
                  <small>{item.sub}</small>
                </div>
                {item.badge && <span className="tag">{item.badge}</span>}
              </button>
            ))
          )}
        </div>
      </div>
    </dialog>
  );
}

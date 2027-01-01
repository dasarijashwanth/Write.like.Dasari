"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const SESSION_KEY = "wld-quick-popup-seen";
const HIDE_FOREVER_KEY = "wld-quick-popup-hide";

const QUICK_TOOLS = [
  {
    href: "/studio",
    badge: "Editor",
    title: "Post Studio",
    text: "Format bold text, check phone & desktop folds, and keep LinkedIn spacing.",
    cta: "Open Studio →",
  },
  {
    href: "/carousel",
    badge: "PDF Export",
    title: "Carousel Maker",
    text: "Turn any post into swipeable 4:5 slides and export a crisp PDF locally.",
    cta: "Make a Carousel →",
  },
  {
    href: "/video",
    badge: "Free MP4",
    title: "Download LinkedIn Videos for Free",
    text: "Paste a public post URL to download MP4 or grab PNG cover frames offline.",
    cta: "Download Video →",
  },
];

export function QuickToolsPopup() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (pathname === "/studio" || pathname === "/carousel" || pathname === "/video") {
      return;
    }
    try {
      if (localStorage.getItem(HIDE_FOREVER_KEY) === "1") return;
      if (sessionStorage.getItem(SESSION_KEY) === "1") return;
    } catch {
      return;
    }

    const timer = window.setTimeout(() => {
      setOpen(true);
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("wld:open-quick-tools", onOpen);
    return () => window.removeEventListener("wld:open-quick-tools", onOpen);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function dismissSession() {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
    setOpen(false);
  }

  function dismissForever() {
    try {
      localStorage.setItem(HIDE_FOREVER_KEY, "1");
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
    setOpen(false);
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          className="quick-fab"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <span aria-hidden="true">⚡</span> Quick tools
        </button>
      )}
      <dialog
        ref={dialogRef}
        className="quick-modal"
        data-lenis-prevent
        aria-labelledby="quick-popup-title"
        onCancel={dismissSession}
        onClick={(e) => {
          if (e.target === dialogRef.current) dismissSession();
        }}
      >
        <div className="quick-inner">
          <div className="row spread">
            <span className="tag">Free · No login needed</span>
            <button
              type="button"
              className="pro-close"
              aria-label="Close quick tools popup"
              onClick={dismissSession}
            >
              ✕
            </button>
          </div>

          <div>
            <h2 id="quick-popup-title">Start with our 3 most-used free tools</h2>
            <p className="note gap-top">
              Jump straight into writing posts, designing carousels, or downloading public LinkedIn videos for free.
            </p>
          </div>

          <div className="quick-grid">
            {QUICK_TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="quick-card"
                onClick={dismissSession}
              >
                <span className="tag">{tool.badge}</span>
                <h3>{tool.title}</h3>
                <p>{tool.text}</p>
                <b>{tool.cta}</b>
              </Link>
            ))}
          </div>

          <div className="pro-foot">
            <button type="button" className="link-btn" onClick={dismissSession}>
              Maybe later
            </button>
            <button type="button" className="link-btn" onClick={dismissForever}>
              Don’t show again
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

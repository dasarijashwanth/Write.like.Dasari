"use client";
import { useState } from "react";

export function ShareLinkButton({ label = "Copy link" }: { label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="btn line mini-btn" onClick={copy}>
      {copied ? "Link copied" : label}
    </button>
  );
}

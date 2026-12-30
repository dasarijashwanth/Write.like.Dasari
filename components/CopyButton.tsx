"use client";
import { useState } from "react";
import { formatForLinkedIn } from "@/lib/unicode";

export function CopyButton({
  text,
  label = "Copy",
  linkedInSpacing = false,
}: {
  text: string;
  label?: string;
  /** Preserves blank lines when pasting into LinkedIn by adding invisible spacers. */
  linkedInSpacing?: boolean;
}) {
  const [message, setMessage] = useState("");

  async function copy() {
    const payload = linkedInSpacing ? formatForLinkedIn(text) : text;
    try {
      await navigator.clipboard.writeText(payload);
      setMessage("Copied");
    } catch {
      setMessage("Copy blocked");
    }
    setTimeout(() => setMessage(""), 1400);
  }

  return <button type="button" className="btn" onClick={copy}>{message || label}</button>;
}

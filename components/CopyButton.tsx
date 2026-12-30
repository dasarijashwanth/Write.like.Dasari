"use client";
import { useState } from "react";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied");
    } catch {
      setMessage("Copy blocked");
    }
    setTimeout(() => setMessage(""), 1400);
  }

  return <button type="button" className="btn" onClick={copy}>{message || label}</button>;
}

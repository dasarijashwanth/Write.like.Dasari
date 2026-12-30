"use client";
import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

export const STUDIO_KEY = "wld-studio-text";

/** State that survives a refresh. Starts from `initial`, so server and browser render the same. */
export function useStored<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) setValue(JSON.parse(saved) as T);
    } catch {
      // Storage can be blocked or hold bad data; the initial value still works.
    }
    setReady(true);
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore: saving is a convenience.
    }
  }, [key, value, ready]);

  return [value, setValue, ready];
}

/** Hands text to the studio, which reads it when it opens. */
export function sendToStudio(text: string, append = false) {
  try {
    const saved = append ? localStorage.getItem(STUDIO_KEY) : null;
    const current = saved ? String(JSON.parse(saved)).trimEnd() : "";
    localStorage.setItem(STUDIO_KEY, JSON.stringify(current ? `${current}\n\n${text}` : text));
  } catch {
    // Ignore: the studio opens with its last draft instead.
  }
}

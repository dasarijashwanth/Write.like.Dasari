"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

export const STUDIO_KEY = "wld-studio-text";

function readStorage<T>(key: string): { found: boolean; value?: T } {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return { found: false };
    return { found: true, value: JSON.parse(raw) as T };
  } catch {
    return { found: false };
  }
}

function writeStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be full or blocked in restricted contexts.
  }
}

/**
 * Reliable auto-saved state backed by localStorage (zero login needed).
 * - Starts from `initial` for SSR/hydration parity, then loads saved data once on mount.
 * - Never overwrites existing saved data on mount (fixes the StrictMode/effect race).
 * - Writes synchronously on every change so closing or refreshing the tab never loses edits.
 * - Syncs automatically across open Chrome tabs on the same origin.
 */
export function useStored<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>, boolean] {
  const [value, setValueState] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const latestRef = useRef<T>(initial);
  latestRef.current = value;

  useEffect(() => {
    const loaded = readStorage<T>(key);
    if (loaded.found) {
      latestRef.current = loaded.value as T;
      setValueState(loaded.value as T);
    }
    setReady(true);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== key || event.newValue === null) return;
      try {
        const next = JSON.parse(event.newValue) as T;
        latestRef.current = next;
        setValueState(next);
      } catch {
        // Ignore malformed external updates.
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key]);

  const setValue = useCallback<Dispatch<SetStateAction<T>>>(
    (action) => {
      const next =
        typeof action === "function"
          ? (action as (prev: T) => T)(latestRef.current)
          : action;
      latestRef.current = next;
      writeStorage(key, next);
      setValueState(next);
    },
    [key],
  );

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

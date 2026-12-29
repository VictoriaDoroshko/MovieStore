"use client";

import { useSyncExternalStore } from "react";
import {
  ACCENT_STORAGE_KEY,
  DEFAULT_ACCENT,
  isAccent,
  type Accent,
} from "./accent";

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = (): Accent => {
  const value = document.documentElement.dataset.accent;
  return isAccent(value) ? value : DEFAULT_ACCENT;
};

const getServerSnapshot = (): Accent => DEFAULT_ACCENT;

const setAccent = (accent: Accent) => {
  document.documentElement.dataset.accent = accent;
  try {
    localStorage.setItem(ACCENT_STORAGE_KEY, accent);
  } catch {
    // Private mode or a full storage: the choice lasts until a reload.
  }
  listeners.forEach((listener) => listener());
};

/** The attribute on <html> is the source of truth; React only follows it. */
export const useAccent = () => ({
  accent: useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot),
  setAccent,
});

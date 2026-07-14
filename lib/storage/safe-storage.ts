import type { StateStorage } from "zustand/middleware";

// localStorage wrapper that never throws (private mode, quota, SSR).
// On any failure the app silently falls back to in-memory demo data.
export const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      if (typeof window === "undefined") return null;
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      if (typeof window === "undefined") return;
      window.localStorage.setItem(name, value);
    } catch {
      // ignore — persistence is best-effort in demo mode
    }
  },
  removeItem: (name) => {
    try {
      if (typeof window === "undefined") return;
      window.localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

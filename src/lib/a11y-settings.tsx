/**
 * Accessibility settings — persisted user preferences applied globally.
 * Provides: reduced motion, larger text, high contrast, underline links.
 * State is mirrored to <html> classes and localStorage.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type A11ySettings = {
  reducedMotion: boolean;
  largerText: boolean;
  highContrast: boolean;
  underlineLinks: boolean;
};

const DEFAULTS: A11ySettings = {
  reducedMotion: false,
  largerText: false,
  highContrast: false,
  underlineLinks: false,
};

const KEY = "aas.a11y.v1";

type Ctx = {
  settings: A11ySettings;
  set: <K extends keyof A11ySettings>(k: K, v: A11ySettings[K]) => void;
  reset: () => void;
};

const A11yCtx = createContext<Ctx | null>(null);

export function A11yProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<A11ySettings>(DEFAULTS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setSettings({ ...DEFAULTS, ...JSON.parse(raw) });
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.toggle("a11y-reduced-motion", settings.reducedMotion);
    root.classList.toggle("a11y-larger-text", settings.largerText);
    root.classList.toggle("a11y-high-contrast", settings.highContrast);
    root.classList.toggle("a11y-underline-links", settings.underlineLinks);
    try {
      localStorage.setItem(KEY, JSON.stringify(settings));
    } catch {
      /* ignore */
    }
  }, [settings]);

  const set: Ctx["set"] = (k, v) => setSettings((s) => ({ ...s, [k]: v }));
  const reset = () => setSettings(DEFAULTS);

  return <A11yCtx.Provider value={{ settings, set, reset }}>{children}</A11yCtx.Provider>;
}

export function useA11y() {
  const v = useContext(A11yCtx);
  if (!v) throw new Error("useA11y must be used within A11yProvider");
  return v;
}

/** Read user's reduced-motion pref (setting or OS-level). SSR-safe. */
export function prefersReducedMotionSync(): boolean {
  if (typeof document === "undefined") return false;
  if (document.documentElement.classList.contains("a11y-reduced-motion")) return true;
  if (typeof window !== "undefined" && window.matchMedia)
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return false;
}

/**
 * Footer accessibility widget — opens a compact popover with toggles for
 * reduced motion, larger text, high contrast, and underlined links.
 * Preferences persist across sessions via A11yProvider.
 */
import { useEffect, useRef, useState } from "react";
import { Accessibility, RotateCcw, X } from "lucide-react";
import { useA11y, type A11ySettings } from "@/lib/a11y-settings";

type Item = { key: keyof A11ySettings; label: string; hint: string };

const ITEMS: Item[] = [
  { key: "reducedMotion", label: "Reduce motion", hint: "Disable animations and transitions" },
  { key: "largerText", label: "Larger text", hint: "Increase base font size" },
  { key: "highContrast", label: "High contrast", hint: "Stronger text and borders" },
  { key: "underlineLinks", label: "Underline links", hint: "Always show link underlines" },
];

export function AccessibilityMenu() {
  const { settings, set, reset } = useA11y();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        !btnRef.current?.contains(e.target as Node)
      )
        setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Accessibility settings"
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border/60 bg-canvas px-4 py-2 text-xs font-medium text-foreground shadow-clay-sm transition hover:-translate-y-0.5 hover:shadow-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Accessibility className="h-4 w-4 text-primary" aria-hidden="true" />
        Accessibility
      </button>

      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Accessibility settings"
          className="absolute bottom-full left-0 z-40 mb-3 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-border/60 bg-canvas p-4 shadow-clay animate-in fade-in-0 zoom-in-95"
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Accessibility</h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close accessibility settings"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-alabaster hover:text-foreground"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <ul className="flex flex-col gap-2">
            {ITEMS.map((item) => (
              <li key={item.key}>
                <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl px-2 py-2 hover:bg-alabaster/60">
                  <span className="flex flex-col">
                    <span className="text-sm text-foreground">{item.label}</span>
                    <span className="text-xs text-muted-foreground">{item.hint}</span>
                  </span>
                  <Toggle
                    checked={Boolean(settings[item.key])}
                    onChange={(v) => set(item.key, v)}
                    label={item.label}
                  />
                </label>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={reset}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border/60 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset to defaults
          </button>
        </div>
      )}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        onChange(!checked);
      }}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
        checked ? "bg-primary" : "bg-border"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-canvas shadow transition-transform ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

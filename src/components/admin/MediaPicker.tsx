import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Check, Copy, Image as ImageIcon, Loader2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface MediaAsset {
  id: string;
  storage_path: string;
  public_url: string;
  filename: string;
  mime_type: string | null;
  size_bytes: number | null;
  alt_text: string | null;
  created_at: string;
}

interface MediaPickerProps {
  /** Called with the selected image URL when Insert is clicked. */
  onInsert: (url: string, asset: MediaAsset) => void;
  /** Optional: close the picker (renders a close button when provided). */
  onClose?: () => void;
  /** Currently-selected URL to highlight in the grid. */
  value?: string;
  /** Optional visible heading for the picker. */
  label?: string;
}

/**
 * Enhanced media picker for CMS fields with full keyboard + ARIA support:
 *  - Grid is a listbox with roving tabindex (Arrow keys, Home/End, PageUp/PageDown)
 *  - Enter / Space inserts the focused image; Esc closes the picker
 *  - Search input has aria-controls + aria-activedescendant wiring
 *  - Focus is placed on the search input on mount and returned to the opener on close
 *  - Live-region announces search result counts and copy/insert actions
 */
export function MediaPicker({ onInsert, onClose, value, label = "Media library" }: MediaPickerProps) {
  const uid = useId();
  const gridId = `${uid}-grid`;
  const statusId = `${uid}-status`;
  const searchId = `${uid}-search`;

  const [q, setQ] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");

  const searchRef = useRef<HTMLInputElement>(null);
  const buttonsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const openerRef = useRef<Element | null>(null);

  // Remember the opener so we can restore focus when the picker unmounts/closes.
  useEffect(() => {
    openerRef.current = document.activeElement;
    // Autofocus search — makes typing immediately searchable.
    searchRef.current?.focus();
    return () => {
      if (openerRef.current instanceof HTMLElement) {
        openerRef.current.focus();
      }
    };
  }, []);

  const query = useQuery({
    queryKey: ["admin", "media", "picker"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("media_assets")
        .select("id,storage_path,public_url,filename,mime_type,size_bytes,alt_text,created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as MediaAsset[];
    },
  });

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const all = query.data ?? [];
    if (!needle) return all;
    return all.filter(
      (a) =>
        a.filename.toLowerCase().includes(needle) ||
        (a.alt_text ?? "").toLowerCase().includes(needle),
    );
  }, [q, query.data]);

  // Keep the active index in range and announce result counts.
  useEffect(() => {
    if (activeIndex >= filtered.length) setActiveIndex(0);
    if (q.trim()) {
      setAnnounce(
        filtered.length === 0
          ? `No results for "${q}"`
          : `${filtered.length} result${filtered.length === 1 ? "" : "s"} for "${q}"`,
      );
    } else if (query.data) {
      setAnnounce(`${filtered.length} image${filtered.length === 1 ? "" : "s"} available`);
    }
  }, [filtered.length, q, query.data, activeIndex]);

  const absoluteUrl = useCallback((u: string) => {
    try {
      return new URL(u, typeof window !== "undefined" ? window.location.origin : "http://localhost").toString();
    } catch {
      return u;
    }
  }, []);

  const active = filtered[activeIndex] ?? null;
  const activeOptionId = active ? `${uid}-opt-${active.id}` : undefined;

  // Scroll the active tile into view when it changes.
  useEffect(() => {
    if (!active) return;
    const el = buttonsRef.current.get(active.id);
    el?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  const doInsert = useCallback(
    (a: MediaAsset) => {
      const url = absoluteUrl(a.public_url);
      setAnnounce(`Inserted ${a.filename}`);
      onInsert(url, a);
    },
    [absoluteUrl, onInsert],
  );

  const doCopy = useCallback(
    async (a: MediaAsset) => {
      try {
        await navigator.clipboard.writeText(absoluteUrl(a.public_url));
        setCopiedId(a.id);
        setAnnounce(`Copied URL for ${a.filename}`);
        setTimeout(() => setCopiedId(null), 1500);
      } catch {
        setAnnounce("Copy failed. Your browser may block clipboard access.");
      }
    },
    [absoluteUrl],
  );

  // Compute columns from the DOM to make Arrow Up/Down move a row at a time.
  const columnCount = useRef(1);
  const gridRef = useRef<HTMLUListElement>(null);
  const recomputeColumns = useCallback(() => {
    const grid = gridRef.current;
    if (!grid || grid.children.length === 0) return;
    const first = grid.children[0] as HTMLElement;
    const firstTop = first.offsetTop;
    let cols = 0;
    for (const child of Array.from(grid.children) as HTMLElement[]) {
      if (child.offsetTop === firstTop) cols += 1;
      else break;
    }
    columnCount.current = Math.max(1, cols);
  }, []);
  useEffect(() => {
    recomputeColumns();
    const ro = new ResizeObserver(() => recomputeColumns());
    if (gridRef.current) ro.observe(gridRef.current);
    return () => ro.disconnect();
  }, [filtered.length, recomputeColumns]);

  const handleKeyNav = (e: React.KeyboardEvent) => {
    if (!filtered.length) return;
    const cols = columnCount.current;
    let next = activeIndex;
    switch (e.key) {
      case "ArrowRight":
        next = Math.min(filtered.length - 1, activeIndex + 1);
        break;
      case "ArrowLeft":
        next = Math.max(0, activeIndex - 1);
        break;
      case "ArrowDown":
        next = Math.min(filtered.length - 1, activeIndex + cols);
        break;
      case "ArrowUp":
        next = Math.max(0, activeIndex - cols);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = filtered.length - 1;
        break;
      case "PageDown":
        next = Math.min(filtered.length - 1, activeIndex + cols * 3);
        break;
      case "PageUp":
        next = Math.max(0, activeIndex - cols * 3);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (active) doInsert(active);
        return;
      case "Escape":
        if (onClose) {
          e.preventDefault();
          onClose();
        }
        return;
      default:
        return;
    }
    if (next !== activeIndex) {
      e.preventDefault();
      setActiveIndex(next);
    }
  };

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-label={label}
      aria-describedby={statusId}
      className="rounded-3xl border border-border/60 bg-canvas p-4 shadow-clay-sm focus-within:ring-1 focus-within:ring-primary/30"
      onKeyDown={(e) => {
        if (e.key === "Escape" && onClose) {
          e.preventDefault();
          onClose();
        }
      }}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-medium">
          <ImageIcon className="h-4 w-4" aria-hidden="true" />
          {label}
        </h2>
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            ref={searchRef}
            id={searchId}
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              // Route arrow keys / Enter into the grid without losing search focus.
              if (
                ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End", "PageDown", "PageUp", "Enter"].includes(
                  e.key,
                )
              ) {
                handleKeyNav(e);
              }
            }}
            placeholder="Search by filename or alt text…"
            aria-label="Search media by filename or alt text"
            aria-controls={gridId}
            aria-activedescendant={activeOptionId}
            className="w-full rounded-full border border-border bg-background pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </header>

      {/* Polite live region for search / action announcements */}
      <p id={statusId} className="sr-only" aria-live="polite">
        {announce}
      </p>

      {query.isLoading ? (
        <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading media…
        </p>
      ) : query.isError ? (
        <p className="mt-8 text-sm text-destructive" role="alert">
          Couldn't load media. You need editor or admin access.
        </p>
      ) : filtered.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">
          {q ? `No images match "${q}".` : "No media uploaded yet."}
        </p>
      ) : (
        <ul
          ref={gridRef}
          id={gridId}
          role="listbox"
          aria-label={`${filtered.length} available images`}
          aria-activedescendant={activeOptionId}
          tabIndex={-1}
          onKeyDown={handleKeyNav}
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
        >
          {filtered.map((a, index) => {
            const isActive = index === activeIndex;
            const isCurrent = value && absoluteUrl(a.public_url) === value;
            const optionId = `${uid}-opt-${a.id}`;
            const captionId = `${uid}-cap-${a.id}`;
            return (
              <li key={a.id} className="contents">
                <button
                  ref={(el) => {
                    if (el) buttonsRef.current.set(a.id, el);
                    else buttonsRef.current.delete(a.id);
                  }}
                  id={optionId}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  aria-current={isCurrent ? "true" : undefined}
                  aria-describedby={captionId}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => {
                    setActiveIndex(index);
                  }}
                  onDoubleClick={() => doInsert(a)}
                  onFocus={() => setActiveIndex(index)}
                  className={`group relative block w-full overflow-hidden rounded-xl border text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                    isActive
                      ? "border-primary ring-2 ring-primary/40"
                      : isCurrent
                      ? "border-emerald-500/60"
                      : "border-border hover:border-primary/60"
                  }`}
                >
                  <div className="aspect-square bg-muted">
                    <img
                      src={a.public_url}
                      alt={a.alt_text || `Image: ${a.filename}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {isCurrent && (
                    <span
                      className="absolute left-1.5 top-1.5 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] text-white"
                      aria-label="Currently selected in field"
                    >
                      Current
                    </span>
                  )}
                  {isActive && (
                    <span
                      className="absolute right-1.5 top-1.5 rounded-full bg-primary p-1 text-primary-foreground"
                      aria-hidden="true"
                    >
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                  <div id={captionId} className="border-t border-border/60 bg-background/80 p-2">
                    <p className="truncate text-[11px] font-medium" title={a.filename}>
                      {a.filename}
                    </p>
                    {a.alt_text && (
                      <p className="truncate text-[10px] text-muted-foreground" title={a.alt_text}>
                        {a.alt_text}
                      </p>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
        <div className="min-w-0 flex-1 text-xs text-muted-foreground">
          {active ? (
            <span className="block truncate" title={absoluteUrl(active.public_url)}>
              <span className="sr-only">Selected image URL: </span>
              {absoluteUrl(active.public_url)}
            </span>
          ) : (
            <span>Use arrow keys to browse, Enter to insert, Esc to close.</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => active && doCopy(active)}
            disabled={!active}
            aria-label={active ? `Copy URL for ${active.filename}` : "Copy URL"}
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40"
          >
            {active && copiedId === active.id ? (
              <>
                <Check className="h-3 w-3" aria-hidden="true" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" /> Copy URL
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => active && doInsert(active)}
            disabled={!active}
            aria-label={active ? `Insert URL for ${active.filename}` : "Insert URL"}
            aria-keyshortcuts="Enter"
            className="inline-flex min-h-9 items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-xs text-primary-foreground hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-40"
          >
            Insert URL
          </button>
        </div>
      </footer>
    </section>
  );
}

/**
 * Convenience field: a URL input paired with a toggleable MediaPicker.
 */
export function MediaUrlField({
  label,
  value,
  onChange,
  placeholder = "https://…",
  id,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const autoId = useId();
  const inputId = id ?? `media-url-${autoId}`;
  const previewId = `${inputId}-preview`;
  const toggleRef = useRef<HTMLButtonElement>(null);

  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-describedby={value ? previewId : undefined}
          className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={open ? `${inputId}-picker` : undefined}
          className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs hover:border-primary/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <ImageIcon className="h-4 w-4" aria-hidden="true" />
          {open ? "Hide library" : "Browse library"}
        </button>
      </div>
      {value && (
        <div
          id={previewId}
          className="mt-2 overflow-hidden rounded-xl border border-border/60 bg-muted"
          role="img"
          aria-label={`Preview of ${label}`}
        >
          <img src={value} alt="" className="max-h-40 w-auto object-contain" />
        </div>
      )}
      {open && (
        <div id={`${inputId}-picker`} className="mt-3">
          <MediaPicker
            label={label}
            value={value}
            onInsert={(url) => {
              onChange(url);
              setOpen(false);
              // Return focus to the toggle button explicitly (picker also restores to previous active).
              requestAnimationFrame(() => toggleRef.current?.focus());
            }}
            onClose={() => {
              setOpen(false);
              requestAnimationFrame(() => toggleRef.current?.focus());
            }}
          />
        </div>
      )}
    </div>
  );
}

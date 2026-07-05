import { useMemo, useState } from "react";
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
}

/**
 * Enhanced media picker for CMS fields:
 *  - Search by filename or alt text
 *  - Responsive image grid with previews
 *  - One-click "Insert URL" that returns an absolute URL to the caller
 *  - "Copy URL" fallback for manual paste
 */
export function MediaPicker({ onInsert, onClose, value }: MediaPickerProps) {
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  const absoluteUrl = (u: string) => {
    try {
      return new URL(u, typeof window !== "undefined" ? window.location.origin : "http://localhost").toString();
    } catch {
      return u;
    }
  };

  const selected = filtered.find((a) => a.id === selectedId) ?? null;

  const doInsert = (a: MediaAsset) => {
    onInsert(absoluteUrl(a.public_url), a);
  };

  const doCopy = async (a: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(absoluteUrl(a.public_url));
      setCopiedId(a.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <section
      role="dialog"
      aria-label="Media picker"
      className="rounded-3xl border border-border/60 bg-canvas p-4 shadow-clay-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <ImageIcon className="h-4 w-4" aria-hidden="true" />
          Media library
        </div>
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by filename or alt text…"
            aria-label="Search media"
            className="w-full rounded-full border border-border bg-background pl-9 pr-3 py-1.5 text-xs"
          />
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="rounded-full border border-border p-1.5 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </header>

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
          {q ? "No images match your search." : "No media uploaded yet."}
        </p>
      ) : (
        <ul
          role="listbox"
          aria-label="Available images"
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
        >
          {filtered.map((a) => {
            const isSelected = selectedId === a.id;
            const isCurrent = value && absoluteUrl(a.public_url) === value;
            return (
              <li key={a.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(a.id)}
                  onDoubleClick={() => doInsert(a)}
                  className={`group relative block w-full overflow-hidden rounded-xl border text-left transition ${
                    isSelected
                      ? "border-primary ring-2 ring-primary/40"
                      : isCurrent
                      ? "border-emerald-500/60"
                      : "border-border hover:border-primary/60"
                  }`}
                >
                  <div className="aspect-square bg-muted">
                    <img
                      src={a.public_url}
                      alt={a.alt_text ?? a.filename}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {isCurrent && (
                    <span className="absolute left-1.5 top-1.5 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] text-white">
                      Current
                    </span>
                  )}
                  {isSelected && (
                    <span className="absolute right-1.5 top-1.5 rounded-full bg-primary p-1 text-primary-foreground">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                  <div className="border-t border-border/60 bg-background/80 p-2">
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
          {selected ? (
            <span className="block truncate" title={absoluteUrl(selected.public_url)}>
              {absoluteUrl(selected.public_url)}
            </span>
          ) : (
            <span>Select an image, or double-click to insert.</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => selected && doCopy(selected)}
            disabled={!selected}
            className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground disabled:opacity-40"
          >
            {selected && copiedId === selected.id ? (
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
            onClick={() => selected && doInsert(selected)}
            disabled={!selected}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-xs text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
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
 * Use in CMS forms to give editors a searchable picker with a live preview.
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
  const inputId = id ?? `media-url-${label.toLowerCase().replace(/\s+/g, "-")}`;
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
          className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs hover:border-primary/60"
        >
          <ImageIcon className="h-4 w-4" aria-hidden="true" />
          {open ? "Hide" : "Browse"}
        </button>
      </div>
      {value && (
        <div className="mt-2 overflow-hidden rounded-xl border border-border/60 bg-muted">
          <img src={value} alt="" className="max-h-40 w-auto object-contain" />
        </div>
      )}
      {open && (
        <div className="mt-3">
          <MediaPicker
            value={value}
            onInsert={(url) => {
              onChange(url);
              setOpen(false);
            }}
            onClose={() => setOpen(false)}
          />
        </div>
      )}
    </div>
  );
}

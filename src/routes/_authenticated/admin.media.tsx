import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Loader2,
  Upload,
  Copy,
  Check,
  Trash2,
  Image as ImageIcon,
  Search,
  Tag as TagIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface MediaAsset {
  id: string;
  storage_path: string;
  public_url: string;
  filename: string;
  mime_type: string | null;
  size_bytes: number | null;
  alt_text: string | null;
  tags: string[] | null;
  section: string | null;
  created_at: string;
}

const SECTIONS = [
  { key: "all", label: "All" },
  { key: "hero", label: "Hero" },
  { key: "programs", label: "Programs" },
  { key: "news", label: "News" },
  { key: "founder", label: "Founder" },
  { key: "general", label: "General" },
  { key: "uncategorized", label: "Uncategorized" },
] as const;

const ASSIGNABLE_SECTIONS = SECTIONS.filter(
  (s) => s.key !== "all" && s.key !== "uncategorized",
);

export const Route = createFileRoute("/_authenticated/admin/media")({
  head: () => ({
    meta: [
      { title: "Media library — Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: MediaAdmin,
});

function formatBytes(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "-").toLowerCase();
}

function MediaAdmin() {
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);

  const query = useQuery({
    queryKey: ["admin", "media"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("media_assets")
        .select(
          "id,storage_path,public_url,filename,mime_type,size_bytes,alt_text,tags,section,created_at",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as MediaAsset[];
    },
  });

  const uploadMut = useMutation({
    mutationFn: async (files: File[]) => {
      setUploadError(null);
      let i = 0;
      for (const file of files) {
        i += 1;
        setProgress({ current: i, total: files.length });
        const safe = sanitizeFilename(file.name);
        const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safe}`;
        const { error: upErr } = await supabase.storage
          .from("media")
          .upload(path, file, {
            cacheControl: "3600",
            contentType: file.type || undefined,
            upsert: false,
          });
        if (upErr) throw upErr;
        const publicUrl = `/api/public/media/${path}`;
        const { error: insErr } = await supabase.from("media_assets").insert({
          storage_path: path,
          public_url: publicUrl,
          filename: file.name,
          mime_type: file.type || null,
          size_bytes: file.size,
        });
        if (insErr) throw insErr;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "media"] });
      if (inputRef.current) inputRef.current.value = "";
      toast.success("Uploaded");
    },
    onError: (e: Error) => {
      setUploadError(e.message || "Upload failed. You need editor or admin access.");
    },
    onSettled: () => setProgress(null),
  });

  const deleteMut = useMutation({
    mutationFn: async (asset: MediaAsset) => {
      // Legacy assets don't live in the storage bucket
      if (!asset.storage_path.startsWith("legacy/")) {
        const { error: remErr } = await supabase.storage.from("media").remove([asset.storage_path]);
        if (remErr) throw remErr;
      }
      const { error: delErr } = await supabase.from("media_assets").delete().eq("id", asset.id);
      if (delErr) throw delErr;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "media"] });
      toast.success("Deleted");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateMeta = useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string;
      patch: { alt_text?: string | null; tags?: string[]; section?: string | null };
    }) => {
      const { error } = await supabase.from("media_assets").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "media"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div>
      <header>
        <h1 className="font-editorial text-3xl">Media library</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload once, then tag, assign to a section, and pick from any CMS editor. Press{" "}
          <kbd className="rounded border bg-muted px-1 text-[10px]">/</kbd> to search,{" "}
          <kbd className="rounded border bg-muted px-1 text-[10px]">←</kbd>{" "}
          <kbd className="rounded border bg-muted px-1 text-[10px]">→</kbd> to move,{" "}
          <kbd className="rounded border bg-muted px-1 text-[10px]">Enter</kbd> to copy URL.
        </p>
      </header>

      <div
        className="mt-6 rounded-3xl border-2 border-dashed border-border bg-canvas p-8 text-center transition hover:border-primary/60"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
          if (files.length) uploadMut.mutate(files);
        }}
      >
        <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <p className="mt-3 text-sm text-muted-foreground">Drag images here, or</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploadMut.isPending}
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {uploadMut.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="h-4 w-4" aria-hidden="true" />
          )}
          {uploadMut.isPending && progress
            ? `Uploading ${progress.current} of ${progress.total}…`
            : "Choose files"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length) uploadMut.mutate(files);
          }}
        />
        {uploadError && (
          <p className="mt-3 text-xs text-destructive" role="alert">
            {uploadError}
          </p>
        )}
      </div>

      {query.isLoading ? (
        <p className="mt-10 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading library…
        </p>
      ) : query.isError ? (
        <p className="mt-10 text-sm text-destructive" role="alert">
          Couldn't load media. Only editors and admins can view this list.
        </p>
      ) : (query.data ?? []).length === 0 ? (
        <p className="mt-10 text-sm text-muted-foreground">No media uploaded yet.</p>
      ) : (
        <MediaGrid
          searchRef={searchRef}
          assets={query.data ?? []}
          onDelete={(asset) => {
            if (confirm(`Delete "${asset.filename}"? This cannot be undone.`)) {
              deleteMut.mutate(asset);
            }
          }}
          onSaveMeta={(id, patch) => updateMeta.mutate({ id, patch })}
        />
      )}
    </div>
  );
}

function MediaGrid({
  searchRef,
  assets,
  onDelete,
  onSaveMeta,
}: {
  searchRef: React.RefObject<HTMLInputElement | null>;
  assets: MediaAsset[];
  onDelete: (a: MediaAsset) => void;
  onSaveMeta: (id: string, patch: { alt_text?: string | null; tags?: string[]; section?: string | null }) => void;
}) {
  const [q, setQ] = useState("");
  const [section, setSection] = useState<(typeof SECTIONS)[number]["key"]>("all");
  const [tag, setTag] = useState<string | null>(null);
  const gridRef = useRef<HTMLUListElement>(null);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const a of assets) (a.tags ?? []).forEach((t) => set.add(t));
    return Array.from(set).sort();
  }, [assets]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return assets.filter((a) => {
      if (section === "uncategorized" ? a.section : section !== "all" && a.section !== section) {
        return false;
      }
      if (tag && !(a.tags ?? []).includes(tag)) return false;
      if (!needle) return true;
      return (
        a.filename.toLowerCase().includes(needle) ||
        (a.alt_text ?? "").toLowerCase().includes(needle) ||
        (a.tags ?? []).some((t) => t.toLowerCase().includes(needle))
      );
    });
  }, [q, section, tag, assets]);

  // Global shortcut: "/" focuses search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchRef]);

  // Arrow-key navigation between cards
  const onGridKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
    const target = e.target as HTMLElement;
    if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT") return;
    const cards = Array.from(gridRef.current?.querySelectorAll<HTMLLIElement>('[data-media-card="true"]') ?? []);
    const idx = cards.findIndex((c) => c === document.activeElement || c.contains(document.activeElement));
    if (idx < 0) return;
    // Compute columns from layout
    const first = cards[0];
    const cols = first
      ? Math.max(1, Math.round((gridRef.current!.clientWidth + 16) / (first.offsetWidth + 16)))
      : 1;
    let next = idx;
    if (e.key === "ArrowRight") next = Math.min(cards.length - 1, idx + 1);
    else if (e.key === "ArrowLeft") next = Math.max(0, idx - 1);
    else if (e.key === "ArrowDown") next = Math.min(cards.length - 1, idx + cols);
    else if (e.key === "ArrowUp") next = Math.max(0, idx - cols);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = cards.length - 1;
    else return;
    e.preventDefault();
    cards[next]?.focus();
  };

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            ref={searchRef}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by filename, alt text, or tag…  (press /)"
            aria-label="Search media"
            className="w-full rounded-full border border-border bg-background pl-9 pr-3 py-1.5 text-sm"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          {filtered.length} of {assets.length}
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Filter by section"
        className="mt-4 flex flex-wrap items-center gap-1.5"
      >
        {SECTIONS.map((s) => {
          const active = section === s.key;
          return (
            <button
              key={s.key}
              role="tab"
              aria-selected={active}
              onClick={() => setSection(s.key)}
              className={`relative rounded-full px-3 py-1 text-xs uppercase tracking-wider transition ${
                active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="media-section-pill"
                  className="absolute inset-0 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 500, damping: 34 }}
                />
              )}
              <span className="relative">{s.label}</span>
            </button>
          );
        })}
      </div>

      {allTags.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <TagIcon className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setTag(null)}
            className={`rounded-full px-2 py-0.5 text-[11px] ${
              tag === null ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            any tag
          </button>
          {allTags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTag(t === tag ? null : t)}
              className={`rounded-full px-2 py-0.5 text-[11px] ${
                tag === t
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No images match your filters.</p>
      ) : (
        <ul
          ref={gridRef}
          role="grid"
          aria-label="Media assets"
          onKeyDown={onGridKey}
          className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
        >
          <AnimatePresence initial={false}>
            {filtered.map((asset) => (
              <MediaCard
                key={asset.id}
                asset={asset}
                onDelete={() => onDelete(asset)}
                onSaveMeta={(patch) => onSaveMeta(asset.id, patch)}
              />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </>
  );
}

function MediaCard({
  asset,
  onDelete,
  onSaveMeta,
}: {
  asset: MediaAsset;
  onDelete: () => void;
  onSaveMeta: (patch: { alt_text?: string | null; tags?: string[]; section?: string | null }) => void;
}) {
  const [alt, setAlt] = useState(asset.alt_text ?? "");
  const [tagsStr, setTagsStr] = useState((asset.tags ?? []).join(", "));
  const [copied, setCopied] = useState(false);

  useEffect(() => setAlt(asset.alt_text ?? ""), [asset.alt_text]);
  useEffect(() => setTagsStr((asset.tags ?? []).join(", ")), [asset.tags]);

  const copy = async () => {
    try {
      const absolute = new URL(asset.public_url, window.location.origin).toString();
      await navigator.clipboard.writeText(absolute);
      setCopied(true);
      toast.success("URL copied");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  const parseTags = (v: string) =>
    Array.from(
      new Set(
        v
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
      ),
    );

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      role="gridcell"
      tabIndex={0}
      data-media-card="true"
      aria-label={`${asset.filename}${asset.section ? `, section ${asset.section}` : ""}. Press Enter to copy URL.`}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
          e.preventDefault();
          copy();
        }
      }}
      className="group overflow-hidden rounded-2xl border border-border/60 bg-canvas shadow-clay-sm outline-none transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        {/* eslint-disable-next-line jsx-a11y/img-redundant-alt */}
        <img
          src={asset.public_url}
          alt={asset.alt_text ?? asset.filename}
          loading="lazy"
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
        {asset.section && (
          <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[10px] uppercase tracking-wider text-foreground shadow-sm">
            {asset.section}
          </span>
        )}
      </div>
      <div className="p-3">
        <p className="truncate text-xs font-medium" title={asset.filename}>
          {asset.filename}
        </p>
        <p className="text-[11px] text-muted-foreground">
          {formatBytes(asset.size_bytes)}
          {asset.mime_type ? ` · ${asset.mime_type.replace("image/", "")}` : ""}
        </p>

        <label className="sr-only" htmlFor={`alt-${asset.id}`}>
          Alt text for {asset.filename}
        </label>
        <input
          id={`alt-${asset.id}`}
          type="text"
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          onBlur={() => {
            const trimmed = alt.trim() || null;
            if (trimmed !== asset.alt_text) onSaveMeta({ alt_text: trimmed });
          }}
          placeholder="Alt text (accessibility)"
          className="mt-2 w-full rounded-lg border border-border bg-background px-2 py-1 text-xs"
        />

        <label className="sr-only" htmlFor={`tags-${asset.id}`}>
          Tags for {asset.filename}, comma separated
        </label>
        <input
          id={`tags-${asset.id}`}
          type="text"
          value={tagsStr}
          onChange={(e) => setTagsStr(e.target.value)}
          onBlur={() => {
            const parsed = parseTags(tagsStr);
            const current = asset.tags ?? [];
            const same = parsed.length === current.length && parsed.every((t, i) => t === current[i]);
            if (!same) onSaveMeta({ tags: parsed });
          }}
          placeholder="tags, comma, separated"
          className="mt-1.5 w-full rounded-lg border border-border bg-background px-2 py-1 text-xs"
        />

        <label className="sr-only" htmlFor={`section-${asset.id}`}>
          Assign {asset.filename} to a section
        </label>
        <select
          id={`section-${asset.id}`}
          value={asset.section ?? ""}
          onChange={(e) => onSaveMeta({ section: e.target.value || null })}
          className="mt-1.5 w-full rounded-lg border border-border bg-background px-2 py-1 text-xs"
        >
          <option value="">Unassigned</option>
          {ASSIGNABLE_SECTIONS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>

        <div className="mt-2 flex items-center gap-1">
          <button
            type="button"
            onClick={copy}
            className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-border bg-background px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
            aria-label={`Copy URL for ${asset.filename}`}
          >
            {copied ? (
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
            onClick={onDelete}
            className="rounded-lg border border-border bg-background p-1.5 text-muted-foreground hover:border-destructive hover:text-destructive"
            aria-label={`Delete ${asset.filename}`}
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.li>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Upload, Copy, Check, Trash2, Image as ImageIcon, Search } from "lucide-react";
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
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);

  const query = useQuery({
    queryKey: ["admin", "media"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("media_assets")
        .select("id,storage_path,public_url,filename,mime_type,size_bytes,alt_text,created_at")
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
    },
    onError: (e: Error) => {
      setUploadError(e.message || "Upload failed. You need editor or admin access.");
    },
    onSettled: () => setProgress(null),
  });

  const deleteMut = useMutation({
    mutationFn: async (asset: MediaAsset) => {
      const { error: remErr } = await supabase.storage.from("media").remove([asset.storage_path]);
      if (remErr) throw remErr;
      const { error: delErr } = await supabase.from("media_assets").delete().eq("id", asset.id);
      if (delErr) throw delErr;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "media"] }),
  });

  const updateAlt = useMutation({
    mutationFn: async ({ id, alt_text }: { id: string; alt_text: string }) => {
      const { error } = await supabase
        .from("media_assets")
        .update({ alt_text: alt_text.trim() || null })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "media"] }),
  });

  return (
    <div>
      <header>
        <h1 className="font-editorial text-3xl">Media library</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload images once, then reference them from any CMS page. URLs are stable.
        </p>
      </header>

      <div
        className="mt-6 rounded-3xl border-2 border-dashed border-border bg-canvas p-8 text-center transition hover:border-primary/60"
        onDragOver={(e) => {
          e.preventDefault();
        }}
        onDrop={(e) => {
          e.preventDefault();
          const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/"));
          if (files.length) uploadMut.mutate(files);
        }}
      >
        <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
        <p className="mt-3 text-sm text-muted-foreground">
          Drag images here, or
        </p>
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
          assets={query.data ?? []}
          onDelete={(asset) => {
            if (confirm(`Delete "${asset.filename}"? This cannot be undone.`)) {
              deleteMut.mutate(asset);
            }
          }}
          onSaveAlt={(id, alt) => updateAlt.mutate({ id, alt_text: alt })}
        />
      )}
    </div>
  );
}

function MediaGrid({
  assets,
  onDelete,
  onSaveAlt,
}: {
  assets: MediaAsset[];
  onDelete: (a: MediaAsset) => void;
  onSaveAlt: (id: string, alt: string) => void;
}) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return assets;
    return assets.filter(
      (a) =>
        a.filename.toLowerCase().includes(needle) ||
        (a.alt_text ?? "").toLowerCase().includes(needle),
    );
  }, [q, assets]);
  return (
    <>
      <div className="mt-8 flex items-center gap-3">
        <div className="relative w-full max-w-md">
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
            className="w-full rounded-full border border-border bg-background pl-9 pr-3 py-1.5 text-sm"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          {filtered.length} of {assets.length}
        </span>
      </div>
      {filtered.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No images match your search.</p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((asset) => (
            <MediaCard
              key={asset.id}
              asset={asset}
              onDelete={() => onDelete(asset)}
              onSaveAlt={(alt) => onSaveAlt(asset.id, alt)}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function MediaCard({
  asset,
  onDelete,
  onSaveAlt,
}: {
  asset: MediaAsset;
  onDelete: () => void;
  onSaveAlt: (alt: string) => void;
}) {
  const [alt, setAlt] = useState(asset.alt_text ?? "");
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      const absolute = new URL(asset.public_url, window.location.origin).toString();
      await navigator.clipboard.writeText(absolute);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <li className="group overflow-hidden rounded-2xl border border-border/60 bg-canvas shadow-clay-sm">
      <div className="aspect-square overflow-hidden bg-muted">
        {/* eslint-disable-next-line jsx-a11y/img-redundant-alt */}
        <img
          src={asset.public_url}
          alt={asset.alt_text ?? asset.filename}
          loading="lazy"
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
      </div>
      <div className="p-3">
        <p className="truncate text-xs font-medium" title={asset.filename}>
          {asset.filename}
        </p>
        <p className="text-[11px] text-muted-foreground">
          {formatBytes(asset.size_bytes)}
          {asset.mime_type ? ` · ${asset.mime_type.replace("image/", "")}` : ""}
        </p>
        <input
          type="text"
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          onBlur={() => {
            if ((alt.trim() || null) !== asset.alt_text) onSaveAlt(alt);
          }}
          placeholder="Alt text (accessibility)"
          className="mt-2 w-full rounded-lg border border-border bg-background px-2 py-1 text-xs"
        />
        <div className="mt-2 flex items-center gap-1">
          <button
            type="button"
            onClick={copy}
            className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-border bg-background px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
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
    </li>
  );
}

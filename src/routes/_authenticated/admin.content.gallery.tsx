import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import { Loader2, Plus, Save, Trash2, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { RoleGate } from "@/components/admin/RoleGate";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PublishConfirm } from "@/components/admin/PublishConfirm";

type Album = {
  id: string;
  slug: string;
  title: string;
  title_bn: string | null;
  description: string | null;
  cover_url: string | null;
  sort_order: number;
  published: boolean;
};

export const Route = createFileRoute("/_authenticated/admin/content/gallery")({
  head: () => ({ meta: [{ title: "Gallery — Editor" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <RoleGate allow={["admin", "editor"]} label="Editor">
      <GalleryEditor />
    </RoleGate>
  ),
});

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "album";
}

function GalleryEditor() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["cms", "gallery-albums"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gallery_albums")
        .select("id,slug,title,title_bn,description,cover_url,sort_order,published")
        .order("sort_order");
      if (error) throw error;
      return data as Album[];
    },
  });

  async function addAlbum() {
    const title = "New album";
    const slug = slugify(title + "-" + Date.now().toString(36));
    const { error } = await supabase.from("gallery_albums").insert({
      title, slug, sort_order: (q.data?.length ?? 0) + 1,
    });
    if (error) return toast.error(error.message);
    toast.success("Album created");
    qc.invalidateQueries({ queryKey: ["cms", "gallery-albums"] });
  }

  return (
    <div>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-editorial text-3xl">Gallery</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Group photographs and videos into albums. Published albums appear on <code>/gallery</code>.
          </p>
        </div>
        <button
          onClick={addAlbum}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:-translate-y-0.5 active:scale-95"
        >
          <Plus className="h-4 w-4" /> New album
        </button>
      </header>

      <div className="mt-6">
        {q.isLoading ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            <AnimatePresence initial={false}>
              {(q.data ?? []).map((row) => (
                <AlbumCard key={row.id} row={row} />
              ))}
            </AnimatePresence>
            {(q.data ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">No albums yet.</p>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

function AlbumCard({ row }: { row: Album }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState(row);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(row);

  async function save() {
    setSaving(true);
    const { error } = await supabase.from("gallery_albums").update({
      title: draft.title,
      title_bn: draft.title_bn,
      description: draft.description,
      cover_url: draft.cover_url,
      slug: draft.slug || slugify(draft.title),
      sort_order: draft.sort_order,
    }).eq("id", row.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["cms", "gallery-albums"] });
  }

  async function publishTo(next: boolean) {
    const { error } = await supabase.from("gallery_albums").update({ published: next }).eq("id", row.id);
    if (error) throw error;
    toast.success(next ? "Published" : "Unpublished");
    qc.invalidateQueries({ queryKey: ["cms", "gallery-albums"] });
  }

  async function remove() {
    if (!confirm("Delete this album and all its items?")) return;
    const { error } = await supabase.from("gallery_albums").delete().eq("id", row.id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["cms", "gallery-albums"] });
  }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="overflow-hidden rounded-2xl border border-border/60 bg-canvas shadow-clay-sm"
    >
      <div className="aspect-[16/9] relative overflow-hidden bg-muted">
        {draft.cover_url ? (
          <img src={draft.cover_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-muted-foreground">
            <ImageIcon className="h-8 w-8" />
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center gap-2">
          <StatusBadge published={row.published} />
          <span className="ml-auto text-xs text-muted-foreground">Order</span>
          <input
            type="number"
            value={draft.sort_order}
            onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })}
            className="h-7 w-16 rounded-md border border-border bg-background px-2 text-xs"
          />
        </div>
        <div className="mt-3 grid gap-2">
          <input
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            placeholder="Title (EN)"
            className="h-9 rounded-md border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <input
            value={draft.title_bn ?? ""}
            onChange={(e) => setDraft({ ...draft, title_bn: e.target.value || null })}
            placeholder="Title (BN)"
            className="h-9 rounded-md border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <input
            value={draft.slug}
            onChange={(e) => setDraft({ ...draft, slug: e.target.value })}
            placeholder="URL slug"
            className="h-9 rounded-md border border-border bg-background px-3 font-mono text-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <input
            value={draft.cover_url ?? ""}
            onChange={(e) => setDraft({ ...draft, cover_url: e.target.value || null })}
            placeholder="Cover image URL"
            className="h-9 rounded-md border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <textarea
            value={draft.description ?? ""}
            onChange={(e) => setDraft({ ...draft, description: e.target.value || null })}
            rows={2}
            placeholder="Description"
            className="rounded-md border border-border bg-background p-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            onClick={save}
            disabled={!dirty || saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs uppercase tracking-wider text-primary-foreground transition hover:-translate-y-0.5 active:scale-95 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save
          </button>
          <PublishConfirm published={row.published} onConfirm={publishTo} itemLabel={row.title} />
          <button
            onClick={remove}
            className="ml-auto inline-flex items-center gap-1 rounded-full border border-destructive/40 px-3 py-1.5 text-[11px] uppercase tracking-wider text-destructive transition hover:bg-destructive/5"
          >
            <Trash2 className="h-3 w-3" /> Delete
          </button>
        </div>
      </div>
    </motion.li>
  );
}

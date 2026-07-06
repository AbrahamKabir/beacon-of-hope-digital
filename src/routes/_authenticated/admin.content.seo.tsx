import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import { Loader2, Save, Search } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { RoleGate } from "@/components/admin/RoleGate";

type SeoRow = {
  route_key: string;
  title: string | null;
  title_bn: string | null;
  description: string | null;
  description_bn: string | null;
  og_image_url: string | null;
  canonical: string | null;
  noindex: boolean;
};

export const Route = createFileRoute("/_authenticated/admin/content/seo")({
  head: () => ({ meta: [{ title: "SEO — Editor" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <RoleGate allow={["admin", "editor"]} label="Editor">
      <SeoEditor />
    </RoleGate>
  ),
});

function SeoEditor() {
  const [filter, setFilter] = useState("");
  const q = useQuery({
    queryKey: ["cms", "seo"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("seo_settings")
        .select("route_key,title,title_bn,description,description_bn,og_image_url,canonical,noindex")
        .order("route_key");
      if (error) throw error;
      return data as SeoRow[];
    },
  });

  const rows = (q.data ?? []).filter((r) => r.route_key.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-3xl">SEO metadata</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Per-route title, description, and OG image. Rendered by each route's head().
          </p>
        </div>
        <label className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter routes…"
            className="h-9 rounded-full border border-border bg-background pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </label>
      </header>

      <div className="mt-6">
        {q.isLoading ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </p>
        ) : (
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {rows.map((r) => (
                <SeoCard key={r.route_key} row={r} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}

function SeoCard({ row }: { row: SeoRow }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState(row);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(row);

  async function save() {
    setSaving(true);
    const { error } = await supabase.from("seo_settings").update({
      title: draft.title,
      title_bn: draft.title_bn,
      description: draft.description,
      description_bn: draft.description_bn,
      og_image_url: draft.og_image_url,
      canonical: draft.canonical,
      noindex: draft.noindex,
    }).eq("route_key", row.route_key);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(`Saved ${row.route_key}`);
    qc.invalidateQueries({ queryKey: ["cms", "seo"] });
    qc.invalidateQueries({ queryKey: ["seo", row.route_key] });
  }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border/60 bg-canvas p-4 shadow-clay-sm"
    >
      <div className="flex flex-wrap items-center gap-2">
        <code className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs text-primary">{row.route_key}</code>
        <label className="ml-auto inline-flex items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={draft.noindex}
            onChange={(e) => setDraft({ ...draft, noindex: e.target.checked })}
          />
          noindex
        </label>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Field label="Title (EN)" value={draft.title ?? ""} onChange={(v) => setDraft({ ...draft, title: v || null })} />
        <Field label="Title (BN)" value={draft.title_bn ?? ""} onChange={(v) => setDraft({ ...draft, title_bn: v || null })} />
        <Area label="Description (EN)" value={draft.description ?? ""} onChange={(v) => setDraft({ ...draft, description: v || null })} />
        <Area label="Description (BN)" value={draft.description_bn ?? ""} onChange={(v) => setDraft({ ...draft, description_bn: v || null })} />
        <Field label="OG image URL" value={draft.og_image_url ?? ""} onChange={(v) => setDraft({ ...draft, og_image_url: v || null })} />
        <Field label="Canonical (optional)" value={draft.canonical ?? ""} onChange={(v) => setDraft({ ...draft, canonical: v || null })} />
      </div>
      <div className="mt-3 flex justify-end">
        <button
          onClick={save}
          disabled={!dirty || saving}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs uppercase tracking-wider text-primary-foreground transition hover:-translate-y-0.5 active:scale-95 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Save
        </button>
      </div>
    </motion.li>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1 text-xs">
      <span className="uppercase tracking-wider text-muted-foreground">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-md border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}
function Area({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1 text-xs">
      <span className="uppercase tracking-wider text-muted-foreground">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={2}
        className="rounded-md border border-border bg-background p-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

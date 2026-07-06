import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import { Loader2, Plus, Save, Trash2, Star } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { RoleGate } from "@/components/admin/RoleGate";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PublishConfirm } from "@/components/admin/PublishConfirm";

type Testimonial = {
  id: string;
  author: string;
  author_bn: string | null;
  role: string | null;
  role_bn: string | null;
  quote: string;
  quote_bn: string | null;
  avatar_url: string | null;
  program_id: string | null;
  featured: boolean;
  sort_order: number;
  published: boolean;
};

export const Route = createFileRoute("/_authenticated/admin/content/testimonials")({
  head: () => ({ meta: [{ title: "Testimonials — Editor" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <RoleGate allow={["admin", "editor"]} label="Editor">
      <TestimonialsEditor />
    </RoleGate>
  ),
});

function TestimonialsEditor() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["cms", "testimonials"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("testimonials")
        .select("*")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data as Testimonial[];
    },
  });

  async function addNew() {
    const { error } = await supabase.from("testimonials").insert({
      author: "New voice",
      quote: "Their kindness changed everything for us.",
      sort_order: (q.data?.length ?? 0) + 1,
    });
    if (error) return toast.error(error.message);
    toast.success("Draft added");
    qc.invalidateQueries({ queryKey: ["cms", "testimonials"] });
  }

  return (
    <div>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-editorial text-3xl">Testimonials</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Voices from residents, families, and volunteers. Feature the strongest quotes on the home page.
          </p>
        </div>
        <button
          onClick={addNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:-translate-y-0.5 hover:shadow-md active:scale-95"
        >
          <Plus className="h-4 w-4" /> Add testimonial
        </button>
      </header>

      <div className="mt-6">
        {q.isLoading ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </p>
        ) : (
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {(q.data ?? []).map((row) => (
                <TestimonialCard key={row.id} row={row} />
              ))}
            </AnimatePresence>
            {(q.data ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground">No testimonials yet. Add the first one.</p>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

function TestimonialCard({ row }: { row: Testimonial }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState(row);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(row);

  async function save() {
    if (!draft.author.trim() || !draft.quote.trim()) {
      toast.error("Author and quote are required");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("testimonials").update({
      author: draft.author,
      author_bn: draft.author_bn,
      role: draft.role,
      role_bn: draft.role_bn,
      quote: draft.quote,
      quote_bn: draft.quote_bn,
      avatar_url: draft.avatar_url,
      featured: draft.featured,
      sort_order: draft.sort_order,
    }).eq("id", row.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["cms", "testimonials"] });
  }

  async function togglePublish(next: boolean) {
    const { error } = await supabase.from("testimonials").update({ published: next }).eq("id", row.id);
    if (error) return toast.error(error.message);
    toast.success(next ? "Published" : "Unpublished");
    qc.invalidateQueries({ queryKey: ["cms", "testimonials"] });
  }

  async function remove() {
    const { error } = await supabase.from("testimonials").delete().eq("id", row.id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    qc.invalidateQueries({ queryKey: ["cms", "testimonials"] });
  }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className="rounded-2xl border border-border/60 bg-canvas p-4 shadow-clay-sm"
    >
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge published={row.published} />
        <button
          type="button"
          onClick={() => setDraft((d) => ({ ...d, featured: !d.featured }))}
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] uppercase tracking-wider transition ${
            draft.featured ? "border-amber-500 bg-amber-100 text-amber-900" : "border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          <Star className="h-3 w-3" /> {draft.featured ? "Featured" : "Feature on home"}
        </button>
        <span className="ml-auto text-xs text-muted-foreground">Order</span>
        <input
          type="number"
          value={draft.sort_order}
          onChange={(e) => setDraft((d) => ({ ...d, sort_order: Number(e.target.value) }))}
          className="h-7 w-16 rounded-md border border-border bg-background px-2 text-xs"
        />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Field label="Author (EN)" value={draft.author} onChange={(v) => setDraft((d) => ({ ...d, author: v }))} />
        <Field label="Author (BN)" value={draft.author_bn ?? ""} onChange={(v) => setDraft((d) => ({ ...d, author_bn: v || null }))} />
        <Field label="Role (EN)" value={draft.role ?? ""} onChange={(v) => setDraft((d) => ({ ...d, role: v || null }))} />
        <Field label="Role (BN)" value={draft.role_bn ?? ""} onChange={(v) => setDraft((d) => ({ ...d, role_bn: v || null }))} />
        <Field label="Avatar URL" value={draft.avatar_url ?? ""} onChange={(v) => setDraft((d) => ({ ...d, avatar_url: v || null }))} className="sm:col-span-2" />
        <TextArea label="Quote (EN)" value={draft.quote} onChange={(v) => setDraft((d) => ({ ...d, quote: v }))} className="sm:col-span-2" />
        <TextArea label="Quote (BN)" value={draft.quote_bn ?? ""} onChange={(v) => setDraft((d) => ({ ...d, quote_bn: v || null }))} className="sm:col-span-2" />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          onClick={save}
          disabled={!dirty || saving}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-primary-foreground transition hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 disabled:hover:transform-none"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Save
        </button>
        <PublishConfirm
          published={row.published}
          onConfirm={() => togglePublish(!row.published)}
          label={row.author}
        />
        <button
          onClick={remove}
          className="ml-auto inline-flex items-center gap-1 rounded-full border border-destructive/40 px-3 py-1.5 text-[11px] uppercase tracking-wider text-destructive transition hover:bg-destructive/5"
        >
          <Trash2 className="h-3 w-3" /> Delete
        </button>
      </div>
    </motion.li>
  );
}

function Field({ label, value, onChange, className }: { label: string; value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <label className={`flex flex-col gap-1 text-xs ${className ?? ""}`}>
      <span className="uppercase tracking-wider text-muted-foreground">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-md border border-border bg-background px-3 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}
function TextArea({ label, value, onChange, className }: { label: string; value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <label className={`flex flex-col gap-1 text-xs ${className ?? ""}`}>
      <span className="uppercase tracking-wider text-muted-foreground">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="rounded-md border border-border bg-background p-3 text-sm transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

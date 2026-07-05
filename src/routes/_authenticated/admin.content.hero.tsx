import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, ArrowUp, ArrowDown, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MediaUrlField } from "@/components/admin/MediaPicker";
import { Field, TextInput, TextArea, Toggle, PrimaryButton, GhostButton, DestructiveButton, StatusLine } from "@/components/admin/CmsForm";

interface HeroSlide {
  id: string;
  order_index: number;
  image_url: string;
  image_alt: string;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  cta_label: string | null;
  cta_href: string | null;
  is_published: boolean;
}

export const Route = createFileRoute("/_authenticated/admin/content/hero")({
  component: HeroSlidesEditor,
});

function HeroSlidesEditor() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<{ tone: "info" | "success" | "error"; msg: string } | null>(null);

  const q = useQuery({
    queryKey: ["admin", "hero-slides"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("home_hero_slides")
        .select("*")
        .order("order_index", { ascending: true });
      if (error) throw error;
      return data as HeroSlide[];
    },
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "hero-slides"] });
    qc.invalidateQueries({ queryKey: ["home-content"] });
  };

  const createSlide = useMutation({
    mutationFn: async () => {
      const next = (q.data?.length ?? 0) + 1;
      const { error } = await supabase.from("home_hero_slides").insert({
        title: "New slide",
        image_url: "",
        image_alt: "",
        order_index: next,
        is_published: false,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setStatus({ tone: "success", msg: "Added a new draft slide." });
      invalidate();
    },
    onError: (e: Error) => setStatus({ tone: "error", msg: e.message }),
  });

  return (
    <section aria-labelledby="hero-title">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="hero-title" className="font-editorial text-2xl">Home hero slides</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ordered top-to-bottom. Unpublished slides are hidden from the public carousel.
          </p>
        </div>
        <PrimaryButton onClick={() => createSlide.mutate()} disabled={createSlide.isPending}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {createSlide.isPending ? "Adding…" : "Add slide"}
        </PrimaryButton>
      </header>

      {status && (
        <div className="mt-3">
          <StatusLine tone={status.tone}>{status.msg}</StatusLine>
        </div>
      )}

      {q.isLoading ? (
        <p className="mt-8 text-sm text-muted-foreground">Loading…</p>
      ) : q.isError ? (
        <p className="mt-8 text-sm text-destructive" role="alert">
          {(q.error as Error).message}
        </p>
      ) : (q.data?.length ?? 0) === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">No slides yet. Add one to get started.</p>
      ) : (
        <ol className="mt-6 space-y-6">
          {q.data!.map((s, idx) => (
            <SlideRow
              key={s.id}
              slide={s}
              isFirst={idx === 0}
              isLast={idx === q.data!.length - 1}
              onChange={invalidate}
              onStatus={setStatus}
            />
          ))}
        </ol>
      )}
    </section>
  );
}

function SlideRow({
  slide,
  isFirst,
  isLast,
  onChange,
  onStatus,
}: {
  slide: HeroSlide;
  isFirst: boolean;
  isLast: boolean;
  onChange: () => void;
  onStatus: (s: { tone: "info" | "success" | "error"; msg: string }) => void;
}) {
  const [draft, setDraft] = useState<HeroSlide>(slide);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(slide);

  const save = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("home_hero_slides")
      .update({
        image_url: draft.image_url,
        image_alt: draft.image_alt,
        eyebrow: draft.eyebrow,
        title: draft.title,
        subtitle: draft.subtitle,
        cta_label: draft.cta_label,
        cta_href: draft.cta_href,
        is_published: draft.is_published,
        order_index: draft.order_index,
      })
      .eq("id", slide.id);
    setSaving(false);
    if (error) {
      onStatus({ tone: "error", msg: error.message });
    } else {
      onStatus({ tone: "success", msg: `Saved "${draft.title}".` });
      onChange();
    }
  };

  const move = async (delta: -1 | 1) => {
    const { error } = await supabase
      .from("home_hero_slides")
      .update({ order_index: slide.order_index + delta })
      .eq("id", slide.id);
    if (error) onStatus({ tone: "error", msg: error.message });
    else onChange();
  };

  const remove = async () => {
    if (!confirm(`Delete slide "${slide.title}"?`)) return;
    const { error } = await supabase.from("home_hero_slides").delete().eq("id", slide.id);
    if (error) onStatus({ tone: "error", msg: error.message });
    else {
      onStatus({ tone: "success", msg: "Slide deleted." });
      onChange();
    }
  };

  return (
    <li className="rounded-2xl border border-border/60 bg-canvas p-5 shadow-clay-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 pb-3">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
          <span>#{slide.order_index}</span>
          <span>·</span>
          <Toggle
            checked={draft.is_published}
            onChange={(v) => setDraft({ ...draft, is_published: v })}
            label={draft.is_published ? "Published" : "Draft"}
          />
        </div>
        <div className="flex items-center gap-1">
          <GhostButton onClick={() => move(-1)} disabled={isFirst} aria-label="Move slide up">
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </GhostButton>
          <GhostButton onClick={() => move(1)} disabled={isLast} aria-label="Move slide down">
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </GhostButton>
          <DestructiveButton onClick={remove} aria-label={`Delete slide ${slide.title}`}>
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </DestructiveButton>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Field label="Title">
          <TextInput value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        </Field>
        <Field label="Eyebrow (small caps)">
          <TextInput
            value={draft.eyebrow ?? ""}
            onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value || null })}
          />
        </Field>
        <Field label="Subtitle">
          <TextArea
            rows={2}
            value={draft.subtitle ?? ""}
            onChange={(e) => setDraft({ ...draft, subtitle: e.target.value || null })}
          />
        </Field>
        <Field label="Image alt text" hint="Describe the image for screen readers.">
          <TextInput
            value={draft.image_alt}
            onChange={(e) => setDraft({ ...draft, image_alt: e.target.value })}
          />
        </Field>
        <div className="md:col-span-2">
          <MediaUrlField
            label="Image URL"
            value={draft.image_url}
            onChange={(url) => setDraft({ ...draft, image_url: url })}
          />
        </div>
        <Field label="CTA label">
          <TextInput
            value={draft.cta_label ?? ""}
            onChange={(e) => setDraft({ ...draft, cta_label: e.target.value || null })}
          />
        </Field>
        <Field label="CTA link (path or URL)">
          <TextInput
            value={draft.cta_href ?? ""}
            onChange={(e) => setDraft({ ...draft, cta_href: e.target.value || null })}
          />
        </Field>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2">
        {dirty && <span className="text-[11px] text-muted-foreground">Unsaved changes</span>}
        <PrimaryButton onClick={save} disabled={!dirty || saving}>
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          {saving ? "Saving…" : "Save"}
        </PrimaryButton>
      </div>
    </li>
  );
}

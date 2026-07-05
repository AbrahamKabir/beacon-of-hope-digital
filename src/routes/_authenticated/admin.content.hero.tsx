import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion, Reorder } from "motion/react";
import { Plus, Trash2, ArrowUp, ArrowDown, Save, GripVertical } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { MediaUrlField } from "@/components/admin/MediaPicker";
import { Field, TextInput, TextArea, PrimaryButton, GhostButton, DestructiveButton } from "@/components/admin/CmsForm";
import { PublishConfirm } from "@/components/admin/PublishConfirm";
import { heroSlideSchema, type HeroSlideInput } from "@/lib/cms-schemas";
import { useZodDraft } from "@/lib/use-zod-draft";

interface HeroSlide extends HeroSlideInput {
  id: string;
}

export const Route = createFileRoute("/_authenticated/admin/content/hero")({
  component: HeroSlidesEditor,
});

function HeroSlidesEditor() {
  const qc = useQueryClient();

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
    qc.invalidateQueries({ queryKey: ["home-content-preview"] });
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
      toast.success("Draft slide added");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <section aria-labelledby="hero-title">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-primary/70">Home / Hero</p>
          <h1 id="hero-title" className="mt-1 font-editorial text-3xl">Hero slides</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ordered top-to-bottom. Unpublished slides stay out of the public carousel.
          </p>
        </div>
        <PrimaryButton onClick={() => createSlide.mutate()} disabled={createSlide.isPending}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {createSlide.isPending ? "Adding…" : "Add slide"}
        </PrimaryButton>
      </header>

      {q.isLoading ? (
        <p className="mt-8 text-sm text-muted-foreground">Loading…</p>
      ) : q.isError ? (
        <p className="mt-8 text-sm text-destructive" role="alert">
          {(q.error as Error).message}
        </p>
      ) : (q.data?.length ?? 0) === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 rounded-3xl border border-dashed border-border/60 p-10 text-center text-sm text-muted-foreground"
        >
          No slides yet. Add one to get started.
        </motion.div>
      ) : (
        <ol className="mt-6 space-y-5">
          <AnimatePresence initial={false}>
            {q.data!.map((s, idx) => (
              <SlideRow
                key={s.id}
                slide={s}
                isFirst={idx === 0}
                isLast={idx === q.data!.length - 1}
                onChange={invalidate}
              />
            ))}
          </AnimatePresence>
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
}: {
  slide: HeroSlide;
  isFirst: boolean;
  isLast: boolean;
  onChange: () => void;
}) {
  const { draft, set, errors, dirty, validateNow, reset } = useZodDraft<HeroSlideInput>(
    {
      title: slide.title,
      eyebrow: slide.eyebrow,
      subtitle: slide.subtitle,
      image_url: slide.image_url,
      image_alt: slide.image_alt,
      cta_label: slide.cta_label,
      cta_href: slide.cta_href,
      order_index: slide.order_index,
      is_published: slide.is_published,
    },
    heroSlideSchema,
  );
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const parsed = validateNow();
    if (!parsed) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("home_hero_slides").update(parsed).eq("id", slide.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success(`Saved “${parsed.title}”`);
      reset(parsed);
      onChange();
    }
  };

  const flipPublish = async (next: boolean) => {
    const { error } = await supabase
      .from("home_hero_slides")
      .update({ is_published: next })
      .eq("id", slide.id);
    if (error) throw error;
    toast.success(next ? "Slide published" : "Slide unpublished");
    onChange();
  };

  const move = async (delta: -1 | 1) => {
    const { error } = await supabase
      .from("home_hero_slides")
      .update({ order_index: slide.order_index + delta })
      .eq("id", slide.id);
    if (error) toast.error(error.message);
    else onChange();
  };

  const remove = async () => {
    if (!confirm(`Delete slide "${slide.title}"?`)) return;
    const { error } = await supabase.from("home_hero_slides").delete().eq("id", slide.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Slide deleted");
      onChange();
    }
  };

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ type: "spring", stiffness: 340, damping: 28 }}
      className="overflow-hidden rounded-3xl border border-border/60 bg-canvas shadow-clay-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 bg-alabaster/50 px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-mono text-primary">
            {slide.order_index}
          </span>
          <div className="text-sm">
            <p className="font-editorial text-base leading-tight">{slide.title || "Untitled"}</p>
            <p className="text-[11px] text-muted-foreground">{slide.image_alt || "No alt yet"}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <PublishConfirm
            published={slide.is_published}
            onConfirm={flipPublish}
            itemLabel={`slide “${slide.title}”`}
          />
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

      <div className="grid gap-4 p-5 md:grid-cols-2">
        <Field label="Title" error={errors.title}>
          <TextInput value={draft.title} invalid={!!errors.title} onChange={(e) => set("title", e.target.value)} />
        </Field>
        <Field label="Eyebrow (small caps)" error={errors.eyebrow}>
          <TextInput
            value={draft.eyebrow ?? ""}
            invalid={!!errors.eyebrow}
            onChange={(e) => set("eyebrow", e.target.value || null)}
          />
        </Field>
        <Field label="Subtitle" error={errors.subtitle}>
          <TextArea
            rows={2}
            value={draft.subtitle ?? ""}
            invalid={!!errors.subtitle}
            onChange={(e) => set("subtitle", e.target.value || null)}
          />
        </Field>
        <Field label="Image alt text" hint="Describe the image for screen readers." error={errors.image_alt}>
          <TextInput
            value={draft.image_alt}
            invalid={!!errors.image_alt}
            onChange={(e) => set("image_alt", e.target.value)}
          />
        </Field>
        <div className="md:col-span-2">
          <Field label="Image URL" error={errors.image_url}>
            <MediaUrlField
              label="Image URL"
              value={draft.image_url}
              onChange={(url) => set("image_url", url)}
            />
          </Field>
        </div>
        <Field label="CTA label" error={errors.cta_label}>
          <TextInput
            value={draft.cta_label ?? ""}
            invalid={!!errors.cta_label}
            onChange={(e) => set("cta_label", e.target.value || null)}
          />
        </Field>
        <Field label="CTA link (path or URL)" error={errors.cta_href}>
          <TextInput
            value={draft.cta_href ?? ""}
            invalid={!!errors.cta_href}
            onChange={(e) => set("cta_href", e.target.value || null)}
          />
        </Field>
        <Field label="Order" error={errors.order_index}>
          <TextInput
            type="number"
            value={draft.order_index}
            invalid={!!errors.order_index}
            onChange={(e) => set("order_index", Number(e.target.value))}
          />
        </Field>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-border/40 bg-alabaster/40 px-5 py-3">
        <AnimatePresence>
          {dirty && (
            <motion.span
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="text-[11px] uppercase tracking-wider text-muted-foreground"
            >
              Unsaved changes
            </motion.span>
          )}
        </AnimatePresence>
        <motion.div whileTap={{ scale: 0.97 }}>
          <PrimaryButton onClick={save} disabled={!dirty || saving}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            {saving ? "Saving…" : "Save"}
          </PrimaryButton>
        </motion.div>
      </div>
    </motion.li>
  );
}

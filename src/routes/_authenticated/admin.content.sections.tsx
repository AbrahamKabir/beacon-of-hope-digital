import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { MediaUrlField } from "@/components/admin/MediaPicker";
import { Field, TextInput, TextArea, PrimaryButton } from "@/components/admin/CmsForm";
import { PublishConfirm } from "@/components/admin/PublishConfirm";
import { homeSectionSchema, type HomeSectionInput } from "@/lib/cms-schemas";
import { useZodDraft } from "@/lib/use-zod-draft";
import { SectionsReorderBar } from "@/components/admin/SectionsReorderBar";

interface HomeSection extends HomeSectionInput {
  id: string;
}

const KEYS: { key: string; label: string; desc: string; showMedia: boolean }[] = [
  { key: "proverb", label: "Proverb", desc: "Scroll-triggered quotation.", showMedia: false },
  { key: "future_vision", label: "Future vision", desc: "Callout for the roadmap ahead.", showMedia: true },
  { key: "video_story", label: "Video story", desc: "Facebook facade + narrative copy.", showMedia: true },
  { key: "founder_spotlight", label: "Founder spotlight", desc: "Copy paired with the founder card.", showMedia: false },
];

export const Route = createFileRoute("/_authenticated/admin/content/sections")({
  component: SectionsEditor,
});

function SectionsEditor() {
  const qc = useQueryClient();

  const q = useQuery({
    queryKey: ["admin", "home-sections"],
    queryFn: async () => {
      const { data, error } = await supabase.from("home_sections").select("*");
      if (error) throw error;
      return data as HomeSection[];
    },
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "home-sections"] });
    qc.invalidateQueries({ queryKey: ["home-content"] });
    qc.invalidateQueries({ queryKey: ["home-content-preview"] });
  };

  return (
    <section aria-labelledby="sections-title" className="max-w-3xl">
      <p className="text-[11px] uppercase tracking-[0.24em] text-primary/70">Home / Sections</p>
      <h1 id="sections-title" className="mt-1 font-editorial text-3xl">Home sections</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Each section maps to a block on the homepage. Missing rows are created on save.
      </p>
      {q.isError && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          {(q.error as Error).message}
        </p>
      )}
      <div className="mt-6">
        <SectionsReorderBar />
      </div>
      <div className="mt-6 space-y-5">
        {KEYS.map((k, i) => {
          const existing = q.data?.find((s) => s.section_key === k.key);
          return (
            <SectionRow
              key={k.key}
              index={i}
              meta={k}
              existing={existing ?? null}
              onChange={invalidate}
            />
          );
        })}
      </div>
    </section>
  );
}

function SectionRow({
  meta,
  existing,
  onChange,
  index,
}: {
  meta: { key: string; label: string; desc: string; showMedia: boolean };
  existing: HomeSection | null;
  onChange: () => void;
  index: number;
}) {
  const { draft, set, errors, dirty, validateNow, reset } = useZodDraft<HomeSectionInput>(
    {
      section_key: meta.key,
      eyebrow: existing?.eyebrow ?? null,
      title: existing?.title ?? null,
      body: existing?.body ?? null,
      media_url: existing?.media_url ?? null,
      media_alt: existing?.media_alt ?? null,
      cta_label: existing?.cta_label ?? null,
      cta_href: existing?.cta_href ?? null,
      is_published: existing?.is_published ?? true,
    },
    homeSectionSchema,
  );
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const parsed = validateNow();
    if (!parsed) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setSaving(true);
    const { error } = existing
      ? await supabase.from("home_sections").update(parsed).eq("id", existing.id)
      : await supabase.from("home_sections").insert(parsed);
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success(`Saved “${meta.label}”`);
      reset(parsed);
      onChange();
    }
  };

  const flipPublish = async (next: boolean) => {
    if (existing) {
      const { error } = await supabase
        .from("home_sections")
        .update({ is_published: next })
        .eq("id", existing.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("home_sections").insert({ ...draft, is_published: next });
      if (error) throw error;
    }
    toast.success(next ? `${meta.label} published` : `${meta.label} unpublished`);
    onChange();
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 340, damping: 28, delay: index * 0.03 }}
      className="overflow-hidden rounded-3xl border border-border/60 bg-canvas shadow-clay-sm"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border/40 bg-alabaster/50 px-5 py-3">
        <div>
          <h2 className="font-editorial text-lg">{meta.label}</h2>
          <p className="text-xs text-muted-foreground">{meta.desc}</p>
        </div>
        <PublishConfirm
          published={!!draft.is_published}
          onConfirm={flipPublish}
          itemLabel={meta.label}
        />
      </header>
      <div className="grid gap-4 p-5 md:grid-cols-2">
        <Field label="Eyebrow" error={errors.eyebrow}>
          <TextInput
            value={draft.eyebrow ?? ""}
            invalid={!!errors.eyebrow}
            onChange={(e) => set("eyebrow", e.target.value || null)}
          />
        </Field>
        <Field label="Title" error={errors.title}>
          <TextInput
            value={draft.title ?? ""}
            invalid={!!errors.title}
            onChange={(e) => set("title", e.target.value || null)}
          />
        </Field>
        <div className="md:col-span-2">
          <Field label="Body" error={errors.body}>
            <TextArea
              rows={4}
              value={draft.body ?? ""}
              invalid={!!errors.body}
              onChange={(e) => set("body", e.target.value || null)}
            />
          </Field>
        </div>
        {meta.showMedia && (
          <>
            <div className="md:col-span-2">
              <Field label="Media URL" error={errors.media_url}>
                <MediaUrlField
                  label="Media URL"
                  value={draft.media_url ?? ""}
                  onChange={(url) => set("media_url", url || null)}
                />
              </Field>
            </div>
            <Field label="Media alt text" error={errors.media_alt}>
              <TextInput
                value={draft.media_alt ?? ""}
                invalid={!!errors.media_alt}
                onChange={(e) => set("media_alt", e.target.value || null)}
              />
            </Field>
          </>
        )}
        <Field label="CTA label" error={errors.cta_label}>
          <TextInput
            value={draft.cta_label ?? ""}
            invalid={!!errors.cta_label}
            onChange={(e) => set("cta_label", e.target.value || null)}
          />
        </Field>
        <Field label="CTA link" error={errors.cta_href}>
          <TextInput
            value={draft.cta_href ?? ""}
            invalid={!!errors.cta_href}
            onChange={(e) => set("cta_href", e.target.value || null)}
          />
        </Field>
      </div>
      <div className="flex items-center justify-end gap-3 border-t border-border/40 bg-alabaster/40 px-5 py-3">
        <AnimatePresence>
          {dirty && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[11px] uppercase tracking-wider text-muted-foreground"
            >
              Unsaved
            </motion.span>
          )}
        </AnimatePresence>
        <motion.div whileTap={{ scale: 0.97 }}>
          <PrimaryButton onClick={save} disabled={saving}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            {saving ? "Saving…" : "Save"}
          </PrimaryButton>
        </motion.div>
      </div>
    </motion.article>
  );
}

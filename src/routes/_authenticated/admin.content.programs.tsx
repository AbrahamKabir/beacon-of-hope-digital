import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Save, Trash2, ChevronDown, ChevronRight, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { MediaUrlField } from "@/components/admin/MediaPicker";
import {
  Field,
  TextInput,
  TextArea,
  PrimaryButton,
  GhostButton,
  DestructiveButton,
} from "@/components/admin/CmsForm";
import { PublishConfirm } from "@/components/admin/PublishConfirm";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { programSchema, type ProgramInput } from "@/lib/cms-schemas";
import { useZodDraft } from "@/lib/use-zod-draft";

interface Program extends ProgramInput {
  id: string;
  features: unknown;
  stats: unknown;
  gallery: unknown;
}

import { RoleGate } from "@/components/admin/RoleGate";

export const Route = createFileRoute("/_authenticated/admin/content/programs")({
  component: () => (
    <RoleGate allow={["admin", "editor"]} label="Editor">
      <ProgramsEditor />
    </RoleGate>
  ),
});

function ProgramsEditor() {
  const qc = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);

  const q = useQuery({
    queryKey: ["admin", "programs"],
    queryFn: async () => {
      const { data, error } = await supabase.from("programs").select("*").order("order_index");
      if (error) throw error;
      return data as Program[];
    },
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "programs"] });
    qc.invalidateQueries({ queryKey: ["programs"] });
    qc.invalidateQueries({ queryKey: ["preview", "programs"] });
  };

  const add = useMutation({
    mutationFn: async () => {
      const slug = `new-program-${Date.now().toString(36)}`;
      const { data, error } = await supabase
        .from("programs")
        .insert({
          slug,
          name: "New program",
          order_index: (q.data?.length ?? 0) + 1,
          is_published: false,
        })
        .select()
        .single();
      if (error) throw error;
      return data as Program;
    },
    onSuccess: (p) => {
      toast.success("Program draft created");
      setOpenId(p.id);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <section aria-labelledby="programs-title">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-primary/70">Our Work / Programs</p>
          <h1 id="programs-title" className="mt-1 font-editorial text-3xl">Programs</h1>
          <p className="text-sm text-muted-foreground">Old-age home, medical, school, and any future wings.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/preview/our-work"
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
          >
            <ExternalLink className="h-3 w-3" /> Preview
          </Link>
          <motion.div whileTap={{ scale: 0.96 }}>
            <PrimaryButton onClick={() => add.mutate()} disabled={add.isPending}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add program
            </PrimaryButton>
          </motion.div>
        </div>
      </header>

      {q.isLoading ? (
        <p className="mt-8 text-sm text-muted-foreground">Loading…</p>
      ) : (
        <ul className="mt-6 space-y-3">
          <AnimatePresence initial={false}>
            {q.data?.map((p) => (
              <ProgramRow
                key={p.id}
                program={p}
                open={openId === p.id}
                onToggle={() => setOpenId(openId === p.id ? null : p.id)}
                onChange={invalidate}
              />
            ))}
          </AnimatePresence>
          {q.data?.length === 0 && (
            <li className="rounded-2xl border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
              No programs yet — add one to begin.
            </li>
          )}
        </ul>
      )}
    </section>
  );
}

function ProgramRow({
  program,
  open,
  onToggle,
  onChange,
}: {
  program: Program;
  open: boolean;
  onToggle: () => void;
  onChange: () => void;
}) {
  const { draft, set, errors, dirty, validateNow, reset } = useZodDraft<ProgramInput>(
    {
      name: program.name,
      slug: program.slug,
      tagline: program.tagline,
      hero_image_url: program.hero_image_url,
      hero_image_alt: program.hero_image_alt,
      body: program.body,
      order_index: program.order_index,
      is_published: program.is_published,
    },
    programSchema,
  );
  const [saving, setSaving] = useState(false);
  const [featuresText, setFeaturesText] = useState(JSON.stringify(program.features ?? [], null, 2));
  const [statsText, setStatsText] = useState(JSON.stringify(program.stats ?? [], null, 2));
  const [galleryText, setGalleryText] = useState(JSON.stringify(program.gallery ?? [], null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);

  const save = async () => {
    const parsed = validateNow();
    if (!parsed) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    let features, stats, gallery;
    try {
      features = JSON.parse(featuresText);
      stats = JSON.parse(statsText);
      gallery = JSON.parse(galleryText);
      setJsonError(null);
    } catch (e) {
      setJsonError((e as Error).message);
      toast.error("Invalid JSON in features/stats/gallery");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("programs")
      .update({ ...parsed, features, stats, gallery })
      .eq("id", program.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success(`Saved “${parsed.name}”`);
      reset(parsed);
      onChange();
    }
  };

  const flipPublish = async (next: boolean) => {
    const { error } = await supabase.from("programs").update({ is_published: next }).eq("id", program.id);
    if (error) throw error;
    toast.success(next ? "Program published" : "Program unpublished");
    onChange();
  };

  const remove = async () => {
    if (!confirm(`Delete program "${program.name}"?`)) return;
    const { error } = await supabase.from("programs").delete().eq("id", program.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Program deleted");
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
      className="overflow-hidden rounded-2xl border border-border/60 bg-canvas shadow-clay-sm"
    >
      <div className="flex w-full items-center justify-between gap-3 px-5 py-3">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`program-${program.id}-panel`}
          className="flex flex-1 items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
        >
          {open ? <ChevronDown className="h-4 w-4" aria-hidden="true" /> : <ChevronRight className="h-4 w-4" aria-hidden="true" />}
          <div>
            <p className="font-editorial text-lg">{program.name}</p>
            <p className="text-xs text-muted-foreground">/{program.slug} · #{program.order_index}</p>
          </div>
        </button>
        <PublishConfirm published={program.is_published} onConfirm={flipPublish} itemLabel={`program “${program.name}”`} />
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`program-${program.id}-panel`}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
            className="border-t border-border/40"
          >
            <div className="grid gap-4 p-5 md:grid-cols-2">
              <Field label="Name" error={errors.name}>
                <TextInput value={draft.name} invalid={!!errors.name} onChange={(e) => set("name", e.target.value)} />
              </Field>
              <Field label="Slug (url segment)" error={errors.slug}>
                <TextInput value={draft.slug} invalid={!!errors.slug} onChange={(e) => set("slug", e.target.value)} />
              </Field>
              <Field label="Tagline" error={errors.tagline}>
                <TextInput
                  value={draft.tagline ?? ""}
                  invalid={!!errors.tagline}
                  onChange={(e) => set("tagline", e.target.value || null)}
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
              <div className="md:col-span-2">
                <Field label="Hero image URL" error={errors.hero_image_url}>
                  <MediaUrlField
                    label="Hero image URL"
                    value={draft.hero_image_url ?? ""}
                    onChange={(url) => set("hero_image_url", url || null)}
                  />
                </Field>
              </div>
              <Field label="Hero alt text" error={errors.hero_image_alt}>
                <TextInput
                  value={draft.hero_image_alt ?? ""}
                  invalid={!!errors.hero_image_alt}
                  onChange={(e) => set("hero_image_alt", e.target.value || null)}
                />
              </Field>
              <div className="md:col-span-2">
                <Field label="Body" error={errors.body}>
                  <TextArea
                    rows={8}
                    value={draft.body ?? ""}
                    invalid={!!errors.body}
                    onChange={(e) => set("body", e.target.value || null)}
                  />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Features (JSON array)" hint='e.g. [{"title":"24/7 care","detail":"…"}]'>
                  <TextArea rows={5} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} className="font-mono text-xs" />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Stats (JSON array)" hint='e.g. [{"label":"Residents","value":"48"}]'>
                  <TextArea rows={4} value={statsText} onChange={(e) => setStatsText(e.target.value)} className="font-mono text-xs" />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Gallery (JSON array of {url, alt})">
                  <TextArea rows={5} value={galleryText} onChange={(e) => setGalleryText(e.target.value)} className="font-mono text-xs" />
                </Field>
              </div>
              {jsonError && (
                <p role="alert" className="md:col-span-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                  {jsonError}
                </p>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border/40 bg-alabaster/40 px-5 py-3">
              <DestructiveButton onClick={remove}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
              </DestructiveButton>
              <div className="flex items-center gap-3">
                <StatusBadge published={program.is_published} />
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
                <GhostButton onClick={() => reset()}>Reset</GhostButton>
                <motion.div whileTap={{ scale: 0.97 }}>
                  <PrimaryButton onClick={save} disabled={!dirty || saving}>
                    <Save className="h-3.5 w-3.5" aria-hidden="true" /> {saving ? "Saving…" : "Save"}
                  </PrimaryButton>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

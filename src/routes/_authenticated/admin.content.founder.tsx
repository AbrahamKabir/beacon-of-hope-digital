import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { MediaUrlField } from "@/components/admin/MediaPicker";
import { Field, TextInput, TextArea, PrimaryButton, GhostButton } from "@/components/admin/CmsForm";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PublishConfirm } from "@/components/admin/PublishConfirm";
import { founderSchema, type FounderInput } from "@/lib/cms-schemas";
import { useZodDraft } from "@/lib/use-zod-draft";

interface Founder extends FounderInput {
  id: string;
}

import { RoleGate } from "@/components/admin/RoleGate";

export const Route = createFileRoute("/_authenticated/admin/content/founder")({
  component: () => (
    <RoleGate allow={["admin", "editor"]} label="Editor">
      <FounderEditor />
    </RoleGate>
  ),
});

const EMPTY: FounderInput = {
  name: "",
  role: null,
  portrait_url: null,
  portrait_alt: null,
  short_bio: null,
  full_bio: null,
  born_on: null,
  birthplace: null,
  is_active: true,
};

function FounderEditor() {
  const qc = useQueryClient();

  const q = useQuery({
    queryKey: ["admin", "founder"],
    queryFn: async () => {
      const { data, error } = await supabase.from("founder_profile").select("*").eq("is_active", true).maybeSingle();
      if (error) throw error;
      return data as Founder | null;
    },
  });

  const initial: FounderInput = q.data
    ? {
        name: q.data.name,
        role: q.data.role,
        portrait_url: q.data.portrait_url,
        portrait_alt: q.data.portrait_alt,
        short_bio: q.data.short_bio,
        full_bio: q.data.full_bio,
        born_on: q.data.born_on,
        birthplace: q.data.birthplace,
        is_active: q.data.is_active,
      }
    : EMPTY;

  const { draft, set, errors, dirty, validateNow, reset } = useZodDraft<FounderInput>(initial, founderSchema);
  const [saving, setSaving] = useState(false);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "founder"] });
    qc.invalidateQueries({ queryKey: ["home-content"] });
    qc.invalidateQueries({ queryKey: ["home-content-preview"] });
  };

  const save = async () => {
    const parsed = validateNow();
    if (!parsed) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setSaving(true);
    const { error } = q.data
      ? await supabase.from("founder_profile").update(parsed).eq("id", q.data.id)
      : await supabase.from("founder_profile").insert(parsed);
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Founder profile saved");
      reset(parsed);
      invalidate();
    }
  };

  const flipActive = async (next: boolean) => {
    if (!q.data) {
      set("is_active", next);
      return;
    }
    const { error } = await supabase.from("founder_profile").update({ is_active: next }).eq("id", q.data.id);
    if (error) throw error;
    toast.success(next ? "Profile activated" : "Profile hidden");
    invalidate();
  };

  if (q.isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;

  return (
    <section aria-labelledby="founder-title" className="max-w-3xl">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-primary/70">Home / Our Story</p>
          <h1 id="founder-title" className="mt-1 font-editorial text-3xl">Founder profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">Displayed in the founder spotlight and the Our Story page.</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge published={draft.is_active} />
          {q.data && (
            <PublishConfirm
              published={q.data.is_active}
              onConfirm={flipActive}
              itemLabel="the founder profile"
            />
          )}
        </div>
      </header>

      <motion.div
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        className="mt-6 overflow-hidden rounded-2xl border border-border/60 bg-canvas shadow-clay-sm"
      >
        <div className="grid gap-4 p-5 md:grid-cols-2">
          <Field label="Name" error={errors.name}>
            <TextInput value={draft.name} invalid={!!errors.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label="Role" error={errors.role}>
            <TextInput
              value={draft.role ?? ""}
              invalid={!!errors.role}
              onChange={(e) => set("role", e.target.value || null)}
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Portrait URL" error={errors.portrait_url}>
              <MediaUrlField
                label="Portrait URL"
                value={draft.portrait_url ?? ""}
                onChange={(url) => set("portrait_url", url || null)}
              />
            </Field>
          </div>
          <Field label="Portrait alt text" error={errors.portrait_alt}>
            <TextInput
              value={draft.portrait_alt ?? ""}
              invalid={!!errors.portrait_alt}
              onChange={(e) => set("portrait_alt", e.target.value || null)}
            />
          </Field>
          <Field label="Born" error={errors.born_on}>
            <TextInput
              value={draft.born_on ?? ""}
              invalid={!!errors.born_on}
              onChange={(e) => set("born_on", e.target.value || null)}
            />
          </Field>
          <Field label="Birthplace" error={errors.birthplace}>
            <TextInput
              value={draft.birthplace ?? ""}
              invalid={!!errors.birthplace}
              onChange={(e) => set("birthplace", e.target.value || null)}
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Short bio (1–2 sentences)" error={errors.short_bio}>
              <TextArea
                rows={3}
                value={draft.short_bio ?? ""}
                invalid={!!errors.short_bio}
                onChange={(e) => set("short_bio", e.target.value || null)}
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Full biography" error={errors.full_bio}>
              <TextArea
                rows={10}
                value={draft.full_bio ?? ""}
                invalid={!!errors.full_bio}
                onChange={(e) => set("full_bio", e.target.value || null)}
              />
            </Field>
          </div>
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
          <GhostButton onClick={() => reset()}>Reset</GhostButton>
          <motion.div whileTap={{ scale: 0.97 }}>
            <PrimaryButton onClick={save} disabled={!dirty || saving}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" /> {saving ? "Saving…" : "Save"}
            </PrimaryButton>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

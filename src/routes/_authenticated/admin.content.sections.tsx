import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MediaUrlField } from "@/components/admin/MediaPicker";
import { Field, TextInput, TextArea, Toggle, PrimaryButton, StatusLine } from "@/components/admin/CmsForm";

interface HomeSection {
  id: string;
  section_key: string;
  eyebrow: string | null;
  title: string | null;
  body: string | null;
  media_url: string | null;
  media_alt: string | null;
  cta_label: string | null;
  cta_href: string | null;
  is_published: boolean;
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
  const [status, setStatus] = useState<{ tone: "info" | "success" | "error"; msg: string } | null>(null);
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
  };

  return (
    <section aria-labelledby="sections-title" className="max-w-3xl">
      <h1 id="sections-title" className="font-editorial text-2xl">Home sections</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Each section maps to a block on the homepage. Missing rows are created on save.
      </p>
      {status && (
        <div className="mt-3">
          <StatusLine tone={status.tone}>{status.msg}</StatusLine>
        </div>
      )}
      {q.isError && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          {(q.error as Error).message}
        </p>
      )}
      <div className="mt-6 space-y-6">
        {KEYS.map((k) => {
          const existing = q.data?.find((s) => s.section_key === k.key);
          return (
            <SectionRow
              key={k.key}
              meta={k}
              existing={existing ?? null}
              onSaved={(msg) => {
                setStatus({ tone: "success", msg });
                invalidate();
              }}
              onError={(msg) => setStatus({ tone: "error", msg })}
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
  onSaved,
  onError,
}: {
  meta: { key: string; label: string; desc: string; showMedia: boolean };
  existing: HomeSection | null;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [draft, setDraft] = useState<Partial<HomeSection>>({
    section_key: meta.key,
    eyebrow: existing?.eyebrow ?? "",
    title: existing?.title ?? "",
    body: existing?.body ?? "",
    media_url: existing?.media_url ?? "",
    media_alt: existing?.media_alt ?? "",
    cta_label: existing?.cta_label ?? "",
    cta_href: existing?.cta_href ?? "",
    is_published: existing?.is_published ?? true,
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const payload = {
      section_key: meta.key,
      eyebrow: draft.eyebrow || null,
      title: draft.title || null,
      body: draft.body || null,
      media_url: draft.media_url || null,
      media_alt: draft.media_alt || null,
      cta_label: draft.cta_label || null,
      cta_href: draft.cta_href || null,
      is_published: !!draft.is_published,
    };
    const { error } = existing
      ? await supabase.from("home_sections").update(payload).eq("id", existing.id)
      : await supabase.from("home_sections").insert(payload);
    setSaving(false);
    if (error) onError(error.message);
    else onSaved(`Saved "${meta.label}".`);
  };

  return (
    <article className="rounded-2xl border border-border/60 bg-canvas p-5 shadow-clay-sm">
      <header className="flex items-start justify-between gap-3 border-b border-border/40 pb-3">
        <div>
          <h2 className="font-editorial text-lg">{meta.label}</h2>
          <p className="text-xs text-muted-foreground">{meta.desc}</p>
        </div>
        <Toggle
          checked={!!draft.is_published}
          onChange={(v) => setDraft({ ...draft, is_published: v })}
          label={draft.is_published ? "Published" : "Draft"}
        />
      </header>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Field label="Eyebrow">
          <TextInput value={draft.eyebrow ?? ""} onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value })} />
        </Field>
        <Field label="Title">
          <TextInput value={draft.title ?? ""} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        </Field>
        <div className="md:col-span-2">
          <Field label="Body">
            <TextArea rows={4} value={draft.body ?? ""} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
          </Field>
        </div>
        {meta.showMedia && (
          <>
            <div className="md:col-span-2">
              <MediaUrlField
                label="Media URL"
                value={draft.media_url ?? ""}
                onChange={(url) => setDraft({ ...draft, media_url: url })}
              />
            </div>
            <Field label="Media alt text">
              <TextInput
                value={draft.media_alt ?? ""}
                onChange={(e) => setDraft({ ...draft, media_alt: e.target.value })}
              />
            </Field>
          </>
        )}
        <Field label="CTA label">
          <TextInput value={draft.cta_label ?? ""} onChange={(e) => setDraft({ ...draft, cta_label: e.target.value })} />
        </Field>
        <Field label="CTA link">
          <TextInput value={draft.cta_href ?? ""} onChange={(e) => setDraft({ ...draft, cta_href: e.target.value })} />
        </Field>
      </div>
      <div className="mt-4 flex justify-end">
        <PrimaryButton onClick={save} disabled={saving}>
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          {saving ? "Saving…" : "Save"}
        </PrimaryButton>
      </div>
    </article>
  );
}

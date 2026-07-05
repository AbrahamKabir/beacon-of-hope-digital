import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Save, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MediaUrlField } from "@/components/admin/MediaPicker";
import { Field, TextInput, TextArea, Toggle, PrimaryButton, GhostButton, DestructiveButton, StatusLine } from "@/components/admin/CmsForm";

interface Program {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  hero_image_url: string | null;
  hero_image_alt: string | null;
  body: string | null;
  features: unknown;
  stats: unknown;
  gallery: unknown;
  order_index: number;
  is_published: boolean;
}

export const Route = createFileRoute("/_authenticated/admin/content/programs")({
  component: ProgramsEditor,
});

function ProgramsEditor() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<{ tone: "info" | "success" | "error"; msg: string } | null>(null);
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
      setStatus({ tone: "success", msg: "Program draft created." });
      setOpenId(p.id);
      invalidate();
    },
    onError: (e: Error) => setStatus({ tone: "error", msg: e.message }),
  });

  return (
    <section aria-labelledby="programs-title">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="programs-title" className="font-editorial text-2xl">Programs</h1>
          <p className="text-sm text-muted-foreground">Our Work → Old-age home, medical, school, and any future wings.</p>
        </div>
        <PrimaryButton onClick={() => add.mutate()} disabled={add.isPending}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add program
        </PrimaryButton>
      </header>
      {status && (
        <div className="mt-3">
          <StatusLine tone={status.tone}>{status.msg}</StatusLine>
        </div>
      )}
      <ul className="mt-6 space-y-3">
        {q.data?.map((p) => (
          <ProgramRow
            key={p.id}
            program={p}
            open={openId === p.id}
            onToggle={() => setOpenId(openId === p.id ? null : p.id)}
            onChange={invalidate}
            onStatus={setStatus}
          />
        ))}
      </ul>
    </section>
  );
}

function ProgramRow({
  program,
  open,
  onToggle,
  onChange,
  onStatus,
}: {
  program: Program;
  open: boolean;
  onToggle: () => void;
  onChange: () => void;
  onStatus: (s: { tone: "info" | "success" | "error"; msg: string }) => void;
}) {
  const [draft, setDraft] = useState<Program>(program);
  const [saving, setSaving] = useState(false);
  const [featuresText, setFeaturesText] = useState(JSON.stringify(program.features ?? [], null, 2));
  const [statsText, setStatsText] = useState(JSON.stringify(program.stats ?? [], null, 2));
  const [galleryText, setGalleryText] = useState(JSON.stringify(program.gallery ?? [], null, 2));

  const save = async () => {
    let features, stats, gallery;
    try {
      features = JSON.parse(featuresText);
      stats = JSON.parse(statsText);
      gallery = JSON.parse(galleryText);
    } catch (e) {
      onStatus({ tone: "error", msg: `Invalid JSON: ${(e as Error).message}` });
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("programs")
      .update({
        slug: draft.slug,
        name: draft.name,
        tagline: draft.tagline,
        hero_image_url: draft.hero_image_url,
        hero_image_alt: draft.hero_image_alt,
        body: draft.body,
        features,
        stats,
        gallery,
        order_index: draft.order_index,
        is_published: draft.is_published,
      })
      .eq("id", program.id);
    setSaving(false);
    if (error) onStatus({ tone: "error", msg: error.message });
    else {
      onStatus({ tone: "success", msg: `Saved "${draft.name}".` });
      onChange();
    }
  };

  const remove = async () => {
    if (!confirm(`Delete program "${program.name}"?`)) return;
    const { error } = await supabase.from("programs").delete().eq("id", program.id);
    if (error) onStatus({ tone: "error", msg: error.message });
    else {
      onStatus({ tone: "success", msg: "Program deleted." });
      onChange();
    }
  };

  return (
    <li className="rounded-2xl border border-border/60 bg-canvas shadow-clay-sm">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`program-${program.id}-panel`}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
      >
        <div className="flex items-center gap-3">
          {open ? <ChevronDown className="h-4 w-4" aria-hidden="true" /> : <ChevronRight className="h-4 w-4" aria-hidden="true" />}
          <div>
            <p className="font-editorial text-lg">{program.name}</p>
            <p className="text-xs text-muted-foreground">/{program.slug} · #{program.order_index}</p>
          </div>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider ${
            program.is_published ? "bg-emerald-500/10 text-emerald-700" : "bg-muted text-muted-foreground"
          }`}
        >
          {program.is_published ? "Published" : "Draft"}
        </span>
      </button>
      {open && (
        <div id={`program-${program.id}-panel`} className="border-t border-border/40 p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Name">
              <TextInput value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </Field>
            <Field label="Slug (url segment)">
              <TextInput value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
            </Field>
            <Field label="Tagline">
              <TextInput
                value={draft.tagline ?? ""}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value || null })}
              />
            </Field>
            <Field label="Order">
              <TextInput
                type="number"
                value={draft.order_index}
                onChange={(e) => setDraft({ ...draft, order_index: Number(e.target.value) })}
              />
            </Field>
            <div className="md:col-span-2">
              <MediaUrlField
                label="Hero image URL"
                value={draft.hero_image_url ?? ""}
                onChange={(url) => setDraft({ ...draft, hero_image_url: url })}
              />
            </div>
            <Field label="Hero alt text">
              <TextInput
                value={draft.hero_image_alt ?? ""}
                onChange={(e) => setDraft({ ...draft, hero_image_alt: e.target.value || null })}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Body (markdown supported by renderer)">
                <TextArea rows={8} value={draft.body ?? ""} onChange={(e) => setDraft({ ...draft, body: e.target.value || null })} />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Features (JSON array)" hint='e.g. [{"title":"24/7 care","body":"…"}]'>
                <TextArea rows={5} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} className="font-mono text-xs" />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Stats (JSON array)" hint='e.g. [{"label":"Residents","value":48}]'>
                <TextArea rows={4} value={statsText} onChange={(e) => setStatsText(e.target.value)} className="font-mono text-xs" />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Gallery (JSON array of {url, alt})">
                <TextArea rows={5} value={galleryText} onChange={(e) => setGalleryText(e.target.value)} className="font-mono text-xs" />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Toggle
                checked={draft.is_published}
                onChange={(v) => setDraft({ ...draft, is_published: v })}
                label={draft.is_published ? "Published" : "Draft (hidden from public)"}
              />
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <DestructiveButton onClick={remove}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
            </DestructiveButton>
            <div className="flex items-center gap-2">
              <GhostButton onClick={() => setDraft(program)}>Reset</GhostButton>
              <PrimaryButton onClick={save} disabled={saving}>
                <Save className="h-3.5 w-3.5" aria-hidden="true" /> {saving ? "Saving…" : "Save"}
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

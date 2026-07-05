import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MediaUrlField } from "@/components/admin/MediaPicker";
import { Field, TextInput, TextArea, Toggle, PrimaryButton, StatusLine } from "@/components/admin/CmsForm";

interface Founder {
  id: string;
  name: string;
  role: string | null;
  portrait_url: string | null;
  portrait_alt: string | null;
  short_bio: string | null;
  full_bio: string | null;
  born_on: string | null;
  birthplace: string | null;
  is_active: boolean;
}

export const Route = createFileRoute("/_authenticated/admin/content/founder")({
  component: FounderEditor,
});

function FounderEditor() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<{ tone: "info" | "success" | "error"; msg: string } | null>(null);

  const q = useQuery({
    queryKey: ["admin", "founder"],
    queryFn: async () => {
      const { data, error } = await supabase.from("founder_profile").select("*").eq("is_active", true).maybeSingle();
      if (error) throw error;
      return data as Founder | null;
    },
  });

  const [draft, setDraft] = useState<Founder | null>(null);
  useEffect(() => {
    if (q.data) setDraft(q.data);
  }, [q.data]);

  const save = async () => {
    if (!draft) return;
    const payload = {
      name: draft.name,
      role: draft.role,
      portrait_url: draft.portrait_url,
      portrait_alt: draft.portrait_alt,
      short_bio: draft.short_bio,
      full_bio: draft.full_bio,
      born_on: draft.born_on,
      birthplace: draft.birthplace,
      is_active: draft.is_active,
    };
    const { error } = q.data
      ? await supabase.from("founder_profile").update(payload).eq("id", draft.id)
      : await supabase.from("founder_profile").insert(payload);
    if (error) setStatus({ tone: "error", msg: error.message });
    else {
      setStatus({ tone: "success", msg: "Founder profile saved." });
      qc.invalidateQueries({ queryKey: ["admin", "founder"] });
      qc.invalidateQueries({ queryKey: ["home-content"] });
    }
  };

  if (q.isLoading || !draft) return <p className="text-sm text-muted-foreground">Loading…</p>;

  return (
    <section aria-labelledby="founder-title" className="max-w-3xl">
      <h1 id="founder-title" className="font-editorial text-2xl">Founder profile</h1>
      <p className="mt-1 text-sm text-muted-foreground">Displayed in the founder spotlight and the Our Story page.</p>
      {status && (
        <div className="mt-3">
          <StatusLine tone={status.tone}>{status.msg}</StatusLine>
        </div>
      )}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Field label="Name">
          <TextInput value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </Field>
        <Field label="Role">
          <TextInput
            value={draft.role ?? ""}
            onChange={(e) => setDraft({ ...draft, role: e.target.value || null })}
          />
        </Field>
        <div className="md:col-span-2">
          <MediaUrlField
            label="Portrait URL"
            value={draft.portrait_url ?? ""}
            onChange={(url) => setDraft({ ...draft, portrait_url: url })}
          />
        </div>
        <Field label="Portrait alt text">
          <TextInput
            value={draft.portrait_alt ?? ""}
            onChange={(e) => setDraft({ ...draft, portrait_alt: e.target.value || null })}
          />
        </Field>
        <Field label="Born">
          <TextInput
            value={draft.born_on ?? ""}
            onChange={(e) => setDraft({ ...draft, born_on: e.target.value || null })}
          />
        </Field>
        <Field label="Birthplace">
          <TextInput
            value={draft.birthplace ?? ""}
            onChange={(e) => setDraft({ ...draft, birthplace: e.target.value || null })}
          />
        </Field>
        <div className="md:col-span-2">
          <Field label="Short bio (1–2 sentences)">
            <TextArea
              rows={3}
              value={draft.short_bio ?? ""}
              onChange={(e) => setDraft({ ...draft, short_bio: e.target.value || null })}
            />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Field label="Full biography">
            <TextArea
              rows={10}
              value={draft.full_bio ?? ""}
              onChange={(e) => setDraft({ ...draft, full_bio: e.target.value || null })}
            />
          </Field>
        </div>
        <div className="md:col-span-2">
          <Toggle
            checked={draft.is_active}
            onChange={(v) => setDraft({ ...draft, is_active: v })}
            label="Active profile (only one should be active)"
          />
        </div>
      </div>
      <div className="mt-6 flex justify-end">
        <PrimaryButton onClick={save}>
          <Save className="h-3.5 w-3.5" aria-hidden="true" /> Save
        </PrimaryButton>
      </div>
    </section>
  );
}

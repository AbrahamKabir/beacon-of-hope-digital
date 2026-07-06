import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Save, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { RoleGate } from "@/components/admin/RoleGate";
import { siteSettingsQueryOptions, type SiteSettings, DEFAULT_SETTINGS } from "@/lib/site-settings.queries";

export const Route = createFileRoute("/_authenticated/admin/content/settings")({
  head: () => ({ meta: [{ title: "Site settings — Editor" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <RoleGate allow={["admin", "editor"]} label="Editor">
      <SettingsEditor />
    </RoleGate>
  ),
});

function SettingsEditor() {
  const qc = useQueryClient();
  const q = useQuery(siteSettingsQueryOptions);
  const [draft, setDraft] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (q.data) setDraft(q.data);
  }, [q.data]);

  async function save() {
    setSaving(true);
    const { error } = await supabase.from("site_settings").update({
      phones: draft.phones,
      emails: draft.emails,
      address: draft.address,
      address_bn: draft.address_bn,
      map_lat: draft.map_lat,
      map_lng: draft.map_lng,
      socials: draft.socials,
      nav: draft.nav,
      footer: draft.footer,
    }).eq("id", 1);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Site settings saved");
    qc.invalidateQueries({ queryKey: ["site-settings"] });
  }

  if (q.isLoading) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading…
      </p>
    );
  }

  return (
    <div>
      <header>
        <h1 className="font-editorial text-3xl">Site settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Contact info, social links, and address shown across the site.
        </p>
      </header>

      <div className="mt-6 grid gap-6">
        <Section title="Phones">
          <ListEditor
            items={draft.phones}
            onChange={(items) => setDraft({ ...draft, phones: items })}
            fields={[{ key: "label", placeholder: "Label (optional)" }, { key: "value", placeholder: "+880 ..." }]}
          />
        </Section>
        <Section title="Emails">
          <ListEditor
            items={draft.emails}
            onChange={(items) => setDraft({ ...draft, emails: items })}
            fields={[{ key: "label", placeholder: "Label (optional)" }, { key: "value", placeholder: "team@..." }]}
          />
        </Section>
        <Section title="Address">
          <div className="grid gap-3 sm:grid-cols-2">
            <TextArea label="Address (EN)" value={draft.address ?? ""} onChange={(v) => setDraft({ ...draft, address: v || null })} />
            <TextArea label="Address (BN)" value={draft.address_bn ?? ""} onChange={(v) => setDraft({ ...draft, address_bn: v || null })} />
          </div>
        </Section>
        <Section title="Social links">
          <div className="grid gap-3 sm:grid-cols-2">
            {(["facebook", "instagram", "youtube", "linkedin", "twitter"] as const).map((k) => (
              <Input
                key={k}
                label={k[0].toUpperCase() + k.slice(1)}
                value={draft.socials[k] ?? ""}
                onChange={(v) => setDraft({ ...draft, socials: { ...draft.socials, [k]: v || undefined } })}
              />
            ))}
          </div>
        </Section>
      </div>

      <div className="sticky bottom-4 z-10 mt-8 flex justify-end">
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl active:scale-95 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save site settings
        </button>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border/60 bg-canvas p-5 shadow-clay-sm">
      <h2 className="mb-4 text-xs uppercase tracking-[0.2em] text-primary">{title}</h2>
      {children}
    </section>
  );
}

function Input({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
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

function TextArea({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1 text-xs">
      <span className="uppercase tracking-wider text-muted-foreground">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="rounded-md border border-border bg-background p-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
    </label>
  );
}

function ListEditor<T extends Record<string, string>>({
  items,
  onChange,
  fields,
}: {
  items: T[];
  onChange: (v: T[]) => void;
  fields: { key: keyof T & string; placeholder: string }[];
}) {
  return (
    <div className="flex flex-col gap-2">
      {items.map((it, i) => (
        <div key={i} className="flex flex-wrap items-center gap-2">
          {fields.map((f) => (
            <input
              key={f.key}
              value={it[f.key] ?? ""}
              placeholder={f.placeholder}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...next[i], [f.key]: e.target.value };
                onChange(next);
              }}
              className="h-9 flex-1 min-w-[10rem] rounded-md border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          ))}
          <button
            onClick={() => onChange(items.filter((_, j) => j !== i))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition"
            aria-label="Remove"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <button
        onClick={() => onChange([...items, Object.fromEntries(fields.map((f) => [f.key, ""])) as T])}
        className="inline-flex items-center gap-1.5 self-start rounded-full border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground transition hover:border-primary hover:text-primary"
      >
        <Plus className="h-3 w-3" /> Add
      </button>
    </div>
  );
}

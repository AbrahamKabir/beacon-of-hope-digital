import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Field, TextInput, TextArea, Toggle, PrimaryButton, DestructiveButton, StatusLine } from "@/components/admin/CmsForm";

interface Metric {
  id: string;
  order_index: number;
  label: string;
  value: number;
  suffix: string | null;
  description: string | null;
  is_published: boolean;
}

export const Route = createFileRoute("/_authenticated/admin/content/metrics")({
  component: MetricsEditor,
});

function MetricsEditor() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<{ tone: "info" | "success" | "error"; msg: string } | null>(null);

  const q = useQuery({
    queryKey: ["admin", "metrics"],
    queryFn: async () => {
      const { data, error } = await supabase.from("impact_metrics").select("*").order("order_index");
      if (error) throw error;
      return data as Metric[];
    },
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "metrics"] });
    qc.invalidateQueries({ queryKey: ["home-content"] });
  };

  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("impact_metrics").insert({
        label: "New metric",
        value: 0,
        order_index: (q.data?.length ?? 0) + 1,
        is_published: false,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setStatus({ tone: "success", msg: "New metric added." });
      invalidate();
    },
    onError: (e: Error) => setStatus({ tone: "error", msg: e.message }),
  });

  return (
    <section aria-labelledby="metrics-title">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="metrics-title" className="font-editorial text-2xl">Impact metrics</h1>
          <p className="text-sm text-muted-foreground">Numbers displayed in the homepage impact strip.</p>
        </div>
        <PrimaryButton onClick={() => add.mutate()} disabled={add.isPending}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add metric
        </PrimaryButton>
      </header>

      {status && (
        <div className="mt-3">
          <StatusLine tone={status.tone}>{status.msg}</StatusLine>
        </div>
      )}

      {q.isLoading ? (
        <p className="mt-8 text-sm text-muted-foreground">Loading…</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {q.data!.map((m) => (
            <MetricCard
              key={m.id}
              metric={m}
              onChange={invalidate}
              onStatus={setStatus}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function MetricCard({
  metric,
  onChange,
  onStatus,
}: {
  metric: Metric;
  onChange: () => void;
  onStatus: (s: { tone: "info" | "success" | "error"; msg: string }) => void;
}) {
  const [draft, setDraft] = useState<Metric>(metric);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(metric);

  const save = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("impact_metrics")
      .update({
        label: draft.label,
        value: draft.value,
        suffix: draft.suffix,
        description: draft.description,
        order_index: draft.order_index,
        is_published: draft.is_published,
      })
      .eq("id", metric.id);
    setSaving(false);
    if (error) onStatus({ tone: "error", msg: error.message });
    else {
      onStatus({ tone: "success", msg: `Saved "${draft.label}".` });
      onChange();
    }
  };

  const remove = async () => {
    if (!confirm(`Delete metric "${metric.label}"?`)) return;
    const { error } = await supabase.from("impact_metrics").delete().eq("id", metric.id);
    if (error) onStatus({ tone: "error", msg: error.message });
    else {
      onStatus({ tone: "success", msg: "Metric deleted." });
      onChange();
    }
  };

  return (
    <li className="rounded-2xl border border-border/60 bg-canvas p-5 shadow-clay-sm">
      <div className="flex items-center justify-between border-b border-border/40 pb-3">
        <Toggle
          checked={draft.is_published}
          onChange={(v) => setDraft({ ...draft, is_published: v })}
          label={draft.is_published ? "Published" : "Draft"}
        />
        <DestructiveButton onClick={remove} aria-label={`Delete metric ${metric.label}`}>
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </DestructiveButton>
      </div>
      <div className="mt-4 grid gap-3">
        <Field label="Label">
          <TextInput value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Value">
            <TextInput
              type="number"
              value={draft.value}
              onChange={(e) => setDraft({ ...draft, value: Number(e.target.value) })}
            />
          </Field>
          <Field label="Suffix">
            <TextInput
              placeholder="+, %, yrs"
              value={draft.suffix ?? ""}
              onChange={(e) => setDraft({ ...draft, suffix: e.target.value || null })}
            />
          </Field>
          <Field label="Order">
            <TextInput
              type="number"
              value={draft.order_index}
              onChange={(e) => setDraft({ ...draft, order_index: Number(e.target.value) })}
            />
          </Field>
        </div>
        <Field label="Description">
          <TextArea
            rows={2}
            value={draft.description ?? ""}
            onChange={(e) => setDraft({ ...draft, description: e.target.value || null })}
          />
        </Field>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        {dirty && <span className="text-[11px] text-muted-foreground">Unsaved</span>}
        <PrimaryButton onClick={save} disabled={!dirty || saving}>
          <Save className="h-3.5 w-3.5" aria-hidden="true" /> {saving ? "Saving…" : "Save"}
        </PrimaryButton>
      </div>
    </li>
  );
}

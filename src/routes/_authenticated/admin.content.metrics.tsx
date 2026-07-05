import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Field, TextInput, TextArea, PrimaryButton, DestructiveButton } from "@/components/admin/CmsForm";
import { PublishConfirm } from "@/components/admin/PublishConfirm";
import { metricSchema, type MetricInput } from "@/lib/cms-schemas";
import { useZodDraft } from "@/lib/use-zod-draft";

interface Metric extends MetricInput {
  id: string;
}

export const Route = createFileRoute("/_authenticated/admin/content/metrics")({
  component: MetricsEditor,
});

function MetricsEditor() {
  const qc = useQueryClient();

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
    qc.invalidateQueries({ queryKey: ["home-content-preview"] });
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
      toast.success("Metric added");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <section aria-labelledby="metrics-title">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-primary/70">Home / Metrics</p>
          <h1 id="metrics-title" className="mt-1 font-editorial text-3xl">Impact metrics</h1>
          <p className="text-sm text-muted-foreground">Numbers displayed in the homepage impact strip.</p>
        </div>
        <motion.div whileTap={{ scale: 0.96 }}>
          <PrimaryButton onClick={() => add.mutate()} disabled={add.isPending}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add metric
          </PrimaryButton>
        </motion.div>
      </header>

      {q.isLoading ? (
        <p className="mt-8 text-sm text-muted-foreground">Loading…</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {q.data!.map((m) => (
              <MetricCard key={m.id} metric={m} onChange={invalidate} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}

function MetricCard({ metric, onChange }: { metric: Metric; onChange: () => void }) {
  const { draft, set, errors, dirty, validateNow, reset } = useZodDraft<MetricInput>(
    {
      label: metric.label,
      value: metric.value,
      suffix: metric.suffix,
      description: metric.description,
      order_index: metric.order_index,
      is_published: metric.is_published,
    },
    metricSchema,
  );
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const parsed = validateNow();
    if (!parsed) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("impact_metrics").update(parsed).eq("id", metric.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success(`Saved “${parsed.label}”`);
      reset(parsed);
      onChange();
    }
  };

  const flipPublish = async (next: boolean) => {
    const { error } = await supabase
      .from("impact_metrics")
      .update({ is_published: next })
      .eq("id", metric.id);
    if (error) throw error;
    toast.success(next ? "Metric published" : "Metric unpublished");
    onChange();
  };

  const remove = async () => {
    if (!confirm(`Delete metric "${metric.label}"?`)) return;
    const { error } = await supabase.from("impact_metrics").delete().eq("id", metric.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Metric deleted");
      onChange();
    }
  };

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ type: "spring", stiffness: 340, damping: 28 }}
      className="overflow-hidden rounded-3xl border border-border/60 bg-canvas shadow-clay-sm"
    >
      <div className="flex items-center justify-between border-b border-border/40 bg-alabaster/50 px-5 py-3">
        <PublishConfirm
          published={metric.is_published}
          onConfirm={flipPublish}
          itemLabel={`metric “${metric.label}”`}
        />
        <DestructiveButton onClick={remove} aria-label={`Delete metric ${metric.label}`}>
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </DestructiveButton>
      </div>
      <div className="grid gap-3 p-5">
        <Field label="Label" error={errors.label}>
          <TextInput
            value={draft.label}
            invalid={!!errors.label}
            onChange={(e) => set("label", e.target.value)}
          />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Value" error={errors.value}>
            <TextInput
              type="number"
              value={draft.value}
              invalid={!!errors.value}
              onChange={(e) => set("value", Number(e.target.value))}
            />
          </Field>
          <Field label="Suffix" error={errors.suffix}>
            <TextInput
              placeholder="+, %, yrs"
              value={draft.suffix ?? ""}
              invalid={!!errors.suffix}
              onChange={(e) => set("suffix", e.target.value || null)}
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
        <Field label="Description" error={errors.description}>
          <TextArea
            rows={2}
            value={draft.description ?? ""}
            invalid={!!errors.description}
            onChange={(e) => set("description", e.target.value || null)}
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
          <PrimaryButton onClick={save} disabled={!dirty || saving}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" /> {saving ? "Saving…" : "Save"}
          </PrimaryButton>
        </motion.div>
      </div>
    </motion.li>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { motion } from "motion/react";
import { FileText, Plus, Trash2, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Field, TextInput, TextArea, PrimaryButton } from "@/components/admin/CmsForm";
import { MediaUrlField } from "@/components/admin/MediaPicker";
import { PublishConfirm } from "@/components/admin/PublishConfirm";
import { RoleGate } from "@/components/admin/RoleGate";

interface Report {
  id: string;
  year: number;
  title: string;
  summary: string | null;
  file_url: string | null;
  is_published: boolean;
  highlights: unknown;
}

export const Route = createFileRoute("/_authenticated/admin/content/reports")({
  head: () => ({ meta: [{ title: "Annual reports — Editor" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <RoleGate allow={["admin", "editor"]} label="Annual reports">
      <ReportsEditor />
    </RoleGate>
  ),
});

function ReportsEditor() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin", "annual-reports"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("annual_reports")
        .select("id,year,title,summary,file_url,is_published,highlights")
        .order("year", { ascending: false });
      if (error) throw error;
      return data as Report[];
    },
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "annual-reports"] });
    qc.invalidateQueries({ queryKey: ["annual-reports"] });
  };

  const addNew = async () => {
    const nextYear = new Date().getFullYear();
    const { error } = await supabase
      .from("annual_reports")
      .insert({ year: nextYear, title: `Annual Report ${nextYear}`, is_published: false });
    if (error) toast.error(error.message);
    else {
      toast.success("New report added");
      invalidate();
    }
  };

  return (
    <section aria-labelledby="reports-title" className="max-w-4xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-primary/70">Content / Reports</p>
          <h1 id="reports-title" className="mt-1 font-editorial text-3xl">Annual reports</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload a PDF per year. Published reports appear on /transparency.
          </p>
        </div>
        <button
          type="button"
          onClick={addNew}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground shadow-clay-sm transition hover:-translate-y-0.5 hover:shadow-clay"
        >
          <Plus className="h-3.5 w-3.5" /> New report
        </button>
      </div>

      {q.isLoading && (
        <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading reports…
        </div>
      )}
      {q.isError && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          {(q.error as Error).message}
        </p>
      )}

      <div className="mt-6 space-y-4">
        {(q.data ?? []).map((r, i) => (
          <ReportCard key={r.id} report={r} index={i} onChange={invalidate} />
        ))}
        {q.data && q.data.length === 0 && (
          <p className="rounded-3xl border border-dashed border-border/60 bg-alabaster/40 p-8 text-center text-sm text-muted-foreground">
            No annual reports yet. Create the first one.
          </p>
        )}
      </div>
    </section>
  );
}

function ReportCard({ report, index, onChange }: { report: Report; index: number; onChange: () => void }) {
  const [year, setYear] = useState(report.year);
  const [title, setTitle] = useState(report.title);
  const [summary, setSummary] = useState(report.summary ?? "");
  const [fileUrl, setFileUrl] = useState(report.file_url ?? "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const dirty =
    year !== report.year ||
    title !== report.title ||
    (summary || "") !== (report.summary ?? "") ||
    (fileUrl || "") !== (report.file_url ?? "");

  const save = async () => {
    if (!title.trim() || !year) {
      toast.error("Year and title are required");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("annual_reports")
      .update({
        year,
        title: title.trim(),
        summary: summary.trim() || null,
        file_url: fileUrl.trim() || null,
      })
      .eq("id", report.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success(`Saved ${title}`);
      onChange();
    }
  };

  const remove = async () => {
    if (!confirm(`Delete ${title}? This cannot be undone.`)) return;
    setDeleting(true);
    const { error } = await supabase.from("annual_reports").delete().eq("id", report.id);
    setDeleting(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted");
      onChange();
    }
  };

  const flipPublish = async (next: boolean) => {
    const { error } = await supabase
      .from("annual_reports")
      .update({ is_published: next })
      .eq("id", report.id);
    if (error) throw error;
    toast.success(next ? "Published" : "Unpublished");
    onChange();
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="overflow-hidden rounded-3xl border border-border/60 bg-canvas shadow-clay-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 bg-alabaster/50 px-5 py-3">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="h-4 w-4 text-primary shrink-0" />
          <span className="truncate font-editorial text-base">{title || "Untitled"}</span>
          <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
            {year}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <PublishConfirm
            published={report.is_published}
            onConfirm={flipPublish}
            itemLabel={title}
          />
          <button
            type="button"
            onClick={remove}
            disabled={deleting}
            className="inline-flex items-center gap-1 rounded-full border border-destructive/40 bg-destructive/5 px-3 py-1.5 text-[11px] text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
          >
            <Trash2 className="h-3 w-3" /> Delete
          </button>
        </div>
      </header>
      <div className="grid gap-4 p-5 md:grid-cols-2">
        <Field label="Year">
          <TextInput
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value) || year)}
          />
        </Field>
        <Field label="Title">
          <TextInput value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <div className="md:col-span-2">
          <Field label="Summary">
            <TextArea rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} />
          </Field>
        </div>
        <div className="md:col-span-2">
          <MediaUrlField
            label="Report PDF or file URL"
            value={fileUrl}
            onChange={setFileUrl}
            placeholder="Upload the PDF via Media, then pick it here."
          />
        </div>
      </div>
      <footer className="flex items-center justify-end gap-3 border-t border-border/40 bg-alabaster/30 px-5 py-3">
        <PrimaryButton onClick={save} disabled={!dirty || saving}>
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </PrimaryButton>
      </footer>
    </motion.article>
  );
}

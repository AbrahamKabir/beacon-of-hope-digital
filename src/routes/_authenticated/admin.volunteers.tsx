import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Mail, Phone, MapPin, Save, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Status = "new" | "contacted" | "onboarded" | "declined" | "archived";

interface VolunteerRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  availability: string | null;
  interests: string[];
  skills: string | null;
  message: string | null;
  status: string;
  notes: string | null;
  created_at: string;
}

const STATUSES: { value: Status; label: string; tone: string }[] = [
  { value: "new", label: "New", tone: "bg-primary/10 text-primary border-primary/30" },
  { value: "contacted", label: "Contacted", tone: "bg-amber-500/10 text-amber-700 border-amber-500/30" },
  { value: "onboarded", label: "Onboarded", tone: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30" },
  { value: "declined", label: "Declined", tone: "bg-destructive/10 text-destructive border-destructive/30" },
  { value: "archived", label: "Archived", tone: "bg-muted text-muted-foreground border-border" },
];

const PAGE_SIZE = 10;

export const Route = createFileRoute("/_authenticated/admin/volunteers")({
  head: () => ({
    meta: [
      { title: "Volunteer applications — Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: VolunteersAdmin,
});

function VolunteersAdmin() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Status | "all">("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState<Status>("contacted");

  const query = useQuery({
    queryKey: ["admin", "volunteers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("volunteer_applications")
        .select("id,name,email,phone,city,availability,interests,skills,message,status,notes,created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as VolunteerRow[];
    },
  });

  const filtered = useMemo(
    () => (query.data ?? []).filter((r) => filter === "all" || r.status === filter),
    [query.data, filter],
  );

  useEffect(() => {
    setPage(1);
    setSelected(new Set());
  }, [filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: query.data?.length ?? 0 };
    for (const s of STATUSES) c[s.value] = 0;
    for (const r of query.data ?? []) c[r.status] = (c[r.status] ?? 0) + 1;
    return c;
  }, [query.data]);

  const pageIds = paged.map((r) => r.id);
  const allSelected = pageIds.length > 0 && pageIds.every((id) => selected.has(id));

  const toggleAll = () => {
    const next = new Set(selected);
    if (allSelected) pageIds.forEach((id) => next.delete(id));
    else pageIds.forEach((id) => next.add(id));
    setSelected(next);
  };

  const toggleOne = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const bulkMut = useMutation({
    mutationFn: async () => {
      const ids = Array.from(selected);
      if (!ids.length) return;
      const { error } = await supabase
        .from("volunteer_applications")
        .update({ status: bulkStatus })
        .in("id", ids);
      if (error) throw error;
    },
    onSuccess: () => {
      setSelected(new Set());
      qc.invalidateQueries({ queryKey: ["admin", "volunteers"] });
    },
  });

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl">Volunteer applications</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track applicants through outreach, onboarding, and follow-up.
          </p>
        </div>
        <button
          type="button"
          onClick={() => qc.invalidateQueries({ queryKey: ["admin", "volunteers"] })}
          className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${query.isFetching ? "animate-spin" : ""}`} aria-hidden="true" />
          Refresh
        </button>
      </header>

      <div className="mt-6 flex flex-wrap gap-2">
        {(["all", ...STATUSES.map((s) => s.value)] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setFilter(v)}
            className={`rounded-full border px-3 py-1 text-xs transition ${
              filter === v
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-canvas text-muted-foreground hover:text-foreground"
            }`}
          >
            {v === "all" ? "All" : STATUSES.find((s) => s.value === v)?.label} · {counts[v] ?? 0}
          </button>
        ))}
      </div>

      {selected.size > 0 && (
        <div
          role="region"
          aria-label="Bulk actions"
          className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm"
        >
          <span className="font-medium">{selected.size} selected</span>
          <label className="flex items-center gap-2 text-xs">
            Set status to
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value as Status)}
              className="rounded-lg border border-border bg-background px-2 py-1 text-xs"
            >
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => bulkMut.mutate()}
            disabled={bulkMut.isPending}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-xs text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {bulkMut.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            Apply
          </button>
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Clear
          </button>
          {bulkMut.isError && (
            <span className="text-xs text-destructive" role="alert">
              Bulk update failed.
            </span>
          )}
        </div>
      )}

      {query.isLoading ? (
        <p className="mt-10 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading applications…
        </p>
      ) : query.isError ? (
        <p className="mt-10 text-sm text-destructive" role="alert">
          Couldn't load applications. Only site admins can view this list.
        </p>
      ) : filtered.length === 0 ? (
        <p className="mt-10 text-sm text-muted-foreground">No applications match this filter.</p>
      ) : (
        <>
          <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                aria-label="Select all on page"
              />
              Select all on page
            </label>
          </div>
          <ul className="mt-3 space-y-4">
            {paged.map((row) => (
              <VolunteerCard
                key={row.id}
                row={row}
                selected={selected.has(row.id)}
                onToggle={() => toggleOne(row.id)}
              />
            ))}
          </ul>

          <nav className="mt-6 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Page {currentPage} of {totalPages} · {filtered.length} total
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 hover:text-foreground disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 hover:text-foreground disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}

function VolunteerCard({
  row,
  selected,
  onToggle,
}: {
  row: VolunteerRow;
  selected: boolean;
  onToggle: () => void;
}) {
  const qc = useQueryClient();
  const [status, setStatus] = useState<string>(row.status);
  const [notes, setNotes] = useState<string>(row.notes ?? "");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setStatus(row.status);
    setNotes(row.notes ?? "");
  }, [row.status, row.notes]);

  const mut = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("volunteer_applications")
        .update({ status, notes: notes.trim() || null })
        .eq("id", row.id);
      if (error) throw error;
    },
    onSuccess: () => {
      setSaved(true);
      qc.invalidateQueries({ queryKey: ["admin", "volunteers"] });
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const tone = STATUSES.find((s) => s.value === status)?.tone ?? STATUSES[0].tone;

  return (
    <li className="rounded-3xl border border-border/60 bg-canvas p-5 shadow-clay-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={selected}
            onChange={onToggle}
            aria-label={`Select ${row.name}`}
            className="mt-1.5"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-editorial text-lg">{row.name}</h3>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider ${tone}`}>
                {STATUSES.find((s) => s.value === status)?.label ?? status}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {new Date(row.created_at).toLocaleString()}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <a href={`mailto:${row.email}`} className="inline-flex items-center gap-1 text-primary hover:underline">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" /> {row.email}
              </a>
              {row.phone && (
                <a href={`tel:${row.phone}`} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" /> {row.phone}
                </a>
              )}
              {row.city && (
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {row.city}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Availability</p>
          <p>{row.availability || "—"}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Interests</p>
          <p className="flex flex-wrap gap-1.5">
            {row.interests.length === 0
              ? "—"
              : row.interests.map((i) => (
                  <span
                    key={i}
                    className="rounded-full border border-border bg-background px-2 py-0.5 text-xs"
                  >
                    {i.replaceAll("_", " ")}
                  </span>
                ))}
          </p>
        </div>
        {row.skills && (
          <div className="md:col-span-2">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Skills</p>
            <p className="whitespace-pre-wrap">{row.skills}</p>
          </div>
        )}
        {row.message && (
          <div className="md:col-span-2">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Message</p>
            <p className="whitespace-pre-wrap rounded-2xl bg-muted/40 p-3 text-sm">{row.message}</p>
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[220px,1fr]">
        <label className="text-xs">
          <span className="mb-1 block uppercase tracking-wider text-muted-foreground">Status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs">
          <span className="mb-1 block uppercase tracking-wider text-muted-foreground">Internal notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder="Interview notes, follow-up plans…"
          />
        </label>
      </div>

      <div className="mt-3 flex items-center justify-end gap-3">
        {mut.isError && (
          <span className="text-xs text-destructive" role="alert">
            Save failed. You may not have admin permissions.
          </span>
        )}
        {saved && <span className="text-xs text-emerald-600">Saved</span>}
        <button
          type="button"
          onClick={() => mut.mutate()}
          disabled={mut.isPending || (status === row.status && (notes.trim() || null) === row.notes)}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-sm text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {mut.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Save changes
        </button>
      </div>
    </li>
  );
}

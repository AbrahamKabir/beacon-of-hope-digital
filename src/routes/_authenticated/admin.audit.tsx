import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Loader2, FileClock, ArrowLeft, Filter, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/hooks/use-roles";

interface AuditRow {
  id: string;
  event_type: string;
  email: string | null;
  ip_address: string | null;
  user_agent: string | null;
  user_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

const EVENT_STYLES: Record<string, string> = {
  role_granted: "bg-emerald-100 text-emerald-900 border-emerald-300",
  role_revoked: "bg-amber-100 text-amber-900 border-amber-300",
  login_success: "bg-sky-100 text-sky-900 border-sky-300",
  login_failure: "bg-rose-100 text-rose-900 border-rose-300",
};

const KNOWN_EVENTS = [
  "role_granted",
  "role_revoked",
  "login_success",
  "login_failure",
] as const;

function csvEscape(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = typeof v === "string" ? v : JSON.stringify(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function exportCsv(rows: AuditRow[], filter: string) {
  const headers = ["created_at", "event_type", "email", "ip_address", "user_id", "user_agent", "metadata"];
  const lines = [headers.join(",")];
  for (const r of rows) {
    lines.push(
      [
        r.created_at,
        r.event_type,
        r.email,
        r.ip_address,
        r.user_id,
        r.user_agent,
        r.metadata,
      ].map(csvEscape).join(","),
    );
  }
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  a.href = url;
  a.download = `audit-log_${filter}_${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const Route = createFileRoute("/_authenticated/admin/audit")({
  head: () => ({
    meta: [
      { title: "Security audit log — Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuditLog,
});

function AuditLog() {
  const { isAdmin, loading } = useIsAdmin();
  const [filter, setFilter] = useState<string>("all");

  const query = useQuery({
    queryKey: ["admin", "audit-log", filter],
    queryFn: async () => {
      let q = supabase
        .from("security_audit_log")
        .select("id,event_type,email,ip_address,user_agent,user_id,metadata,created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      if (filter !== "all") q = q.eq("event_type", filter);
      const { data, error } = await q;
      if (error) throw error;
      return data as AuditRow[];
    },
    enabled: isAdmin,
    staleTime: 10_000,
  });

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking permissions…
      </p>
    );
  }

  if (!isAdmin) {
    return (
      <div className="rounded-3xl border border-destructive/30 bg-destructive/5 p-6">
        <h1 className="font-editorial text-2xl">Admin access required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Only admins can view the security audit log.
        </p>
        <Link
          to="/admin"
          className="mt-4 inline-flex items-center gap-1 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden="true" /> Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div>
      <header>
        <div className="flex items-center gap-2">
          <FileClock className="h-4 w-4 text-primary" aria-hidden="true" />
          <p className="text-xs uppercase tracking-[0.22em] text-primary font-medium">
            Security
          </p>
        </div>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-editorial text-3xl">Audit log</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              The most recent 200 sensitive events. Role changes, sign-ins, and failures land here.
            </p>
          </div>
          <button
            type="button"
            onClick={() => exportCsv(query.data ?? [], filter)}
            disabled={!query.data || query.data.length === 0}
            data-testid="audit-export-csv"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-canvas px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export CSV
          </button>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Filter by event type"
        className="mt-6 flex flex-wrap items-center gap-1.5"
      >
        <Filter className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
        {(["all", ...KNOWN_EVENTS] as const).map((k) => {
          const active = filter === k;
          return (
            <button
              key={k}
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(k)}
              className={`relative rounded-full px-3 py-1 text-[11px] uppercase tracking-wider transition ${
                active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="audit-filter-pill"
                  className="absolute inset-0 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 500, damping: 34 }}
                />
              )}
              <span className="relative">{k.replace("_", " ")}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {query.isLoading ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading events…
          </p>
        ) : query.isError ? (
          <p className="text-sm text-destructive" role="alert">
            Could not load audit log.
          </p>
        ) : (query.data ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">No events match this filter.</p>
        ) : (
          <ol className="space-y-2">
            {(query.data ?? []).map((row) => (
              <motion.li
                key={row.id}
                layout
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-border/60 bg-canvas p-4 shadow-clay-sm"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`rounded-full border px-2 py-0.5 uppercase tracking-wider ${
                      EVENT_STYLES[row.event_type] ?? "bg-muted text-muted-foreground border-border"
                    }`}
                  >
                    {row.event_type.replace(/_/g, " ")}
                  </span>
                  <span className="text-muted-foreground">
                    {new Date(row.created_at).toLocaleString()}
                  </span>
                  {row.email && <span className="text-foreground/80">· {row.email}</span>}
                  {row.ip_address && (
                    <span className="font-mono text-muted-foreground">· {row.ip_address}</span>
                  )}
                </div>
                {row.metadata && Object.keys(row.metadata).length > 0 && (
                  <pre className="mt-2 max-w-full overflow-x-auto rounded-lg bg-muted/60 p-2 text-[11px] leading-snug text-muted-foreground">
                    {JSON.stringify(row.metadata, null, 2)}
                  </pre>
                )}
              </motion.li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

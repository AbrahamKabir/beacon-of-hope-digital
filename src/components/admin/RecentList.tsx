import { motion, useReducedMotion } from "motion/react";
import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RecentListItem {
  id: string;
  title: string;
  subtitle?: string | null;
  badge?: string | null;
  timestamp?: string | null;
  to?: string;
}

interface RecentListProps {
  title: string;
  icon: LucideIcon;
  items: RecentListItem[];
  viewAllTo?: string;
  viewAllLabel?: string;
  emptyLabel?: string;
}

function timeAgo(iso?: string | null): string {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (!then) return "";
  const diff = (Date.now() - then) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function RecentList({
  title,
  icon: Icon,
  items,
  viewAllTo,
  viewAllLabel = "View all",
  emptyLabel = "Nothing yet.",
}: RecentListProps) {
  const reduced = useReducedMotion();

  return (
    <div className="flex h-full flex-col rounded-3xl border border-border/60 bg-canvas p-5 shadow-clay-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="font-editorial text-base">{title}</h2>
        </div>
        {viewAllTo ? (
          // @ts-expect-error dynamic to
          <Link
            to={viewAllTo}
            className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground transition hover:text-primary"
          >
            {viewAllLabel} →
          </Link>
        ) : null}
      </div>

      {items.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">{emptyLabel}</p>
      ) : (
        <ul className="mt-4 flex flex-col divide-y divide-border/40">
          {items.map((item, i) => (
            <motion.li
              key={item.id}
              initial={reduced ? false : { opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.22, delay: 0.04 * i, ease: [0.22, 0.9, 0.3, 1] }}
              className="py-3 first:pt-0 last:pb-0"
            >
              <RowInner item={item} />
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RowInner({ item }: { item: RecentListItem }) {
  const body = (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
        {item.subtitle ? (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {item.subtitle}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        {item.badge ? (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider",
              item.badge === "new"
                ? "bg-primary/10 text-primary ring-1 ring-primary/30"
                : "bg-muted text-muted-foreground",
            )}
          >
            {item.badge}
          </span>
        ) : null}
        {item.timestamp ? (
          <span className="text-[10px] text-muted-foreground">
            {timeAgo(item.timestamp)}
          </span>
        ) : null}
      </div>
    </div>
  );

  if (!item.to) return body;
  return (
    // @ts-expect-error dynamic to
    <Link
      to={item.to}
      className="block rounded-lg px-1 -mx-1 py-0.5 transition hover:bg-alabaster"
    >
      {body}
    </Link>
  );
}

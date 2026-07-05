import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowLeft, Eye, RefreshCw } from "lucide-react";

interface Props {
  onRefresh?: () => void;
  refetching?: boolean;
  label?: string;
}

/** Sticky editor banner that indicates a draft-inclusive preview surface.
 *  Reused across /admin/preview, /admin/preview/our-work, and /admin/preview/news. */
export function PreviewBar({ onRefresh, refetching, label = "Draft preview — includes unpublished content" }: Props) {
  return (
    <motion.div
      initial={{ y: -32, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/40 bg-amber-50/95 px-4 py-2 backdrop-blur"
      role="banner"
    >
      <div className="flex items-center gap-2 text-amber-900">
        <Eye className="h-4 w-4" aria-hidden="true" />
        <span className="text-xs font-medium uppercase tracking-[0.16em]">{label}</span>
      </div>
      <nav aria-label="Preview surfaces" className="flex items-center gap-1 text-[11px] uppercase tracking-wider text-amber-900">
        <Link
          to="/admin/preview"
          className="rounded-full px-2.5 py-1 hover:bg-amber-100 [&.active]:bg-amber-900 [&.active]:text-amber-50"
          activeOptions={{ exact: true }}
        >
          Home
        </Link>
        <Link
          to="/admin/preview/our-work"
          className="rounded-full px-2.5 py-1 hover:bg-amber-100 [&.active]:bg-amber-900 [&.active]:text-amber-50"
        >
          Our Work
        </Link>
        <Link
          to="/admin/preview/news"
          className="rounded-full px-2.5 py-1 hover:bg-amber-100 [&.active]:bg-amber-900 [&.active]:text-amber-50"
        >
          News
        </Link>
      </nav>
      <div className="flex items-center gap-2">
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={refetching}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-700/30 px-3 py-1 text-[11px] uppercase tracking-wider text-amber-900 hover:bg-amber-100 disabled:opacity-60"
          >
            <RefreshCw className={`h-3 w-3 ${refetching ? "animate-spin" : ""}`} aria-hidden="true" />
            {refetching ? "Refreshing" : "Refresh"}
          </button>
        )}
        <Link
          to="/admin/content"
          className="inline-flex items-center gap-1 rounded-full bg-amber-900 px-3 py-1 text-[11px] uppercase tracking-wider text-amber-50 hover:bg-amber-950"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden="true" />
          Back to CMS
        </Link>
      </div>
    </motion.div>
  );
}

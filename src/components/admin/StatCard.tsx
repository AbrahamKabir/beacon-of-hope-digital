import { motion, useReducedMotion } from "motion/react";
import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { AnimatedNumber } from "@/components/common/AnimatedNumber";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  hint?: string;
  to?: string;
  emphasis?: boolean;
  delay?: number;
  format?: (n: number) => string;
}

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  to,
  emphasis,
  delay = 0,
  format,
}: StatCardProps) {
  const reduced = useReducedMotion();
  const inner = (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay, ease: [0.22, 0.9, 0.3, 1] }}
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-border/60 bg-canvas p-5 shadow-clay-sm transition",
        to && "hover:-translate-y-0.5 hover:shadow-editorial",
        emphasis && "ring-1 ring-primary/40",
      )}
    >
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
        <span className="text-[11px] uppercase tracking-[0.18em]">{label}</span>
      </div>
      <div className="mt-3 font-editorial text-4xl leading-none text-foreground">
        <AnimatedNumber value={value} format={format} />
      </div>
      {hint ? (
        <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
      ) : null}
      {emphasis && value > 0 ? (
        <span className="absolute right-4 top-4 flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </span>
      ) : null}
    </motion.div>
  );

  if (!to) return inner;
  return (
    // @ts-expect-error TanStack Link accepts any string via 'to' at authored sites.
    <Link to={to} className="block">
      {inner}
    </Link>
  );
}

import { motion, type HTMLMotionProps } from "motion/react";
import { forwardRef, type ReactNode } from "react";

/** A polished spring-animated surface used across CMS editors. */
export const AnimatedCard = forwardRef<
  HTMLDivElement,
  HTMLMotionProps<"div"> & { children: ReactNode }
>(function AnimatedCard({ children, className = "", ...rest }, ref) {
  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      className={`rounded-3xl border border-border/60 bg-canvas p-5 shadow-clay-sm ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
});

/** Wrap a value that changes so the counter/number smoothly cross-fades. */
export function SoftSwap({ value, className = "" }: { value: string | number; className?: string }) {
  return (
    <motion.span
      key={String(value)}
      initial={{ y: 4, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 480, damping: 34 }}
      className={`inline-block ${className}`}
    >
      {value}
    </motion.span>
  );
}

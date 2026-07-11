import { motion, useReducedMotion } from "motion/react";

/**
 * Small animated checkmark. Draws its path on mount, then holds.
 * Use for inline confirmation after a mutation (150–300ms feel).
 */
export function SuccessCheck({
  size = 16,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.path
        d="M5 12l5 5L20 7"
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
      />
    </motion.svg>
  );
}

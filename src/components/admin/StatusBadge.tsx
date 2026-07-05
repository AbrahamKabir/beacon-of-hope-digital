import { motion } from "motion/react";
import { Check, CircleDashed } from "lucide-react";

/** Animated draft/published pill for CMS lists. */
export function StatusBadge({ published }: { published: boolean }) {
  return (
    <motion.span
      layout
      initial={false}
      animate={{
        backgroundColor: published ? "rgb(16 185 129 / 0.12)" : "rgb(120 113 108 / 0.14)",
        color: published ? "rgb(4 120 87)" : "rgb(87 83 78)",
      }}
      transition={{ type: "spring", stiffness: 380, damping: 30 }}
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em]"
    >
      <motion.span
        key={published ? "on" : "off"}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 26 }}
        className="inline-flex"
      >
        {published ? <Check className="h-3 w-3" /> : <CircleDashed className="h-3 w-3" />}
      </motion.span>
      {published ? "Published" : "Draft"}
    </motion.span>
  );
}

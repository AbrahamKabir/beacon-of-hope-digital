import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, Check, Loader2 } from "lucide-react";
import { StatusBadge } from "./StatusBadge";

interface Props {
  /** Current persisted status. */
  published: boolean;
  /** Called when the user confirms a status flip. Should throw on failure. */
  onConfirm: (next: boolean) => Promise<void>;
  /** Item title shown in the modal for context. */
  itemLabel?: string;
}

/**
 * Publish / unpublish trigger with a spring-animated confirmation dialog.
 * Renders the live status badge inline; opens a modal on click.
 */
export function PublishConfirm({ published, onConfirm, itemLabel = "this item" }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const titleId = useId();
  const descId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open]);

  const next = !published;
  const verb = next ? "Publish" : "Unpublish";

  const confirm = async () => {
    setBusy(true);
    setErr(null);
    try {
      await onConfirm(next);
      setOpen(false);
    } catch (e) {
      setErr((e as Error).message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group inline-flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        aria-label={`${verb} ${itemLabel}`}
      >
        <StatusBadge published={published} />
        <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
          {verb} →
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
          >
            <motion.div
              className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !busy && setOpen(false)}
            />
            <motion.div
              initial={{ y: 12, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 6, opacity: 0, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="relative w-full max-w-md rounded-3xl border border-border/60 bg-canvas p-6 shadow-2xl"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    next ? "bg-emerald-500/12 text-emerald-700" : "bg-amber-500/12 text-amber-700"
                  }`}
                >
                  {next ? <Check className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                </div>
                <div className="flex-1">
                  <h2 id={titleId} className="font-editorial text-xl">
                    {verb} {itemLabel}?
                  </h2>
                  <p id={descId} className="mt-1 text-sm text-muted-foreground">
                    {next
                      ? "This will make the item visible on the live public site immediately."
                      : "This will hide the item from the public site. Editors can still see it in the admin."}
                  </p>
                </div>
              </div>

              {err && (
                <p role="alert" className="mt-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                  {err}
                </p>
              )}

              <div className="mt-6 flex items-center justify-end gap-2">
                <button
                  ref={cancelRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  disabled={busy}
                  className="rounded-full border border-border px-4 py-1.5 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  Cancel
                </button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={confirm}
                  disabled={busy}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs uppercase tracking-wider text-primary-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-70 ${
                    next ? "bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-600" : "bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-600"
                  }`}
                >
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  {busy ? "Working…" : `Confirm ${verb.toLowerCase()}`}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

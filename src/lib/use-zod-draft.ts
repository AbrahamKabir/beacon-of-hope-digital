import { useCallback, useEffect, useState } from "react";
import type { z } from "zod";
import { validate, type FieldErrors } from "@/lib/cms-schemas";

/** Draft state + Zod validation helper for CMS editors.
 *
 * - `draft` / `set` — controlled state; edits clear the field's own error.
 * - `errors` — inline error map keyed by field.
 * - `dirty` — deep-equal comparison to `initial`.
 * - `validateNow` — runs the schema and returns parsed data or false.
 * - `reset` — resets to a fresh initial value.
 */
export function useZodDraft<T extends Record<string, unknown>>(
  initial: T,
  schema: z.ZodType<T>,
) {
  const [draft, setDraft] = useState<T>(initial);
  const [errors, setErrors] = useState<FieldErrors<T>>({});
  const [baseline, setBaseline] = useState<T>(initial);

  // Re-sync when the underlying record changes (e.g. after refetch).
  useEffect(() => {
    setDraft(initial);
    setBaseline(initial);
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(initial)]);

  const set = useCallback(
    <K extends keyof T>(key: K, value: T[K]) => {
      setDraft((d) => ({ ...d, [key]: value }));
      setErrors((prev) => {
        if (!prev[key]) return prev;
        const { [key]: _drop, ...rest } = prev;
        return rest as FieldErrors<T>;
      });
    },
    [],
  );

  const validateNow = useCallback((): T | false => {
    const res = validate(schema, draft);
    if (res.ok) {
      setErrors({});
      return res.data;
    }
    setErrors(res.errors);
    return false;
  }, [draft, schema]);

  const reset = useCallback((next?: T) => {
    const target = next ?? baseline;
    setDraft(target);
    setBaseline(target);
    setErrors({});
  }, [baseline]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);

  return { draft, set, errors, dirty, validateNow, reset, setDraft };
}

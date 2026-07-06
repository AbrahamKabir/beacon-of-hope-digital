/**
 * Helper for reading a bilingual field off a CMS row.
 * `useLocalized(row, "title")` returns `row.title_bn` when locale is `bn`
 * and a Bangla value exists; otherwise it falls back to `row.title`.
 */
import { useTranslation } from "@/i18n/LanguageProvider";

export function useLocalized() {
  const { locale } = useTranslation();
  return function pick<T extends Record<string, unknown>, K extends keyof T & string>(
    row: T | null | undefined,
    field: K,
  ): string {
    if (!row) return "";
    if (locale === "bn") {
      const bn = row[(field + "_bn") as keyof T];
      if (typeof bn === "string" && bn.trim().length > 0) return bn;
    }
    const en = row[field];
    return typeof en === "string" ? en : "";
  };
}

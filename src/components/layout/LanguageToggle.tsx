import { useTranslation, type Locale } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "bn", label: "বাং" },
];

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useTranslation();
  return (
    <div
      role="group"
      aria-label={t("nav.language")}
      className={cn(
        "inline-flex items-center rounded-full border border-border/60 bg-alabaster/60 p-0.5 backdrop-blur",
        className,
      )}
    >
      {LOCALES.map((l) => {
        const active = l.code === locale;
        return (
          <button
            key={l.code}
            type="button"
            aria-pressed={active}
            aria-label={`${t("nav.language")}: ${l.label}`}
            onClick={() => setLocale(l.code)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium tracking-wide transition-colors",
              active
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {l.label}
          </button>
        );
      })}
    </div>
  );
}

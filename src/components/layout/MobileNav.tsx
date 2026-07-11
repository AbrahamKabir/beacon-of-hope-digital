import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useTranslation } from "@/i18n/LanguageProvider";
import { LanguageToggle } from "./LanguageToggle";
import { CtaLink } from "@/components/common/CtaButton";
import { Logo } from "@/components/brand/Logo";
import { AccessibilityMenu } from "./AccessibilityMenu";
import { AdminHeaderLink } from "./AdminHeaderLink";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MobileNav({ open, onOpenChange }: Props) {
  const { t } = useTranslation();
  const close = () => onOpenChange(false);

  const primary: { to: string; label: string }[] = [
    { to: "/our-story", label: t("nav.ourStory") },
    { to: "/our-work", label: t("nav.ourWork") },
    { to: "/our-work/old-age-home", label: `— ${t("nav.oldAgeHome")}` },
    { to: "/our-work/medical-center", label: `— ${t("nav.medicalCenter")}` },
    { to: "/our-work/school", label: `— ${t("nav.school")}` },
    { to: "/volunteer", label: t("nav.volunteer") },
    { to: "/news", label: t("nav.news") },
    { to: "/transparency", label: t("nav.transparency") },
    { to: "/contact", label: t("nav.contact") },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-[88vw] max-w-sm bg-canvas p-0 border-l border-border/60 [&>button]:hidden"
      >
        <SheetHeader className="flex flex-row items-center justify-between border-b border-border/50 p-4">
          <SheetTitle className="flex items-center gap-2 text-left">
            <Logo size={32} />
            <span className="font-editorial text-base">{t("brand.name")}</span>
          </SheetTitle>
          <button
            type="button"
            aria-label={t("nav.closeMenu")}
            onClick={close}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-alabaster"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </SheetHeader>
        <nav
          aria-label="Mobile"
          className="flex flex-col gap-1 px-3 py-5"
        >
          {primary.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={close}
              className="min-h-11 rounded-2xl px-4 py-3 text-base font-medium text-foreground/85 transition-colors hover:bg-alabaster active:bg-alabaster/80 [&.active]:bg-alabaster [&.active]:text-foreground"
              activeProps={{ className: "active" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-3 border-t border-border/50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <AdminHeaderLink variant="mobile" />
          <LanguageToggle />
          <CtaLink to="/donate" variant="donate">
            {t("nav.donate")}
          </CtaLink>
          <AccessibilityMenu />
        </div>
      </SheetContent>
    </Sheet>
  );
}

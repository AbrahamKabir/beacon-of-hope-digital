import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { CtaLink } from "@/components/common/CtaButton";
import { LanguageToggle } from "./LanguageToggle";
import { MobileNav } from "./MobileNav";
import { AdminHeaderLink } from "./AdminHeaderLink";
import { useTranslation } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

export function SiteHeader() {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-5">
      <nav
        aria-label="Primary"
        className={cn(
          "flex w-full max-w-6xl items-center justify-between gap-4 rounded-full border border-border/50 bg-canvas/70 pl-3 pr-2 backdrop-blur-xl transition-all duration-300",
          scrolled
            ? "py-1.5 shadow-editorial bg-canvas/85"
            : "py-2.5 shadow-clay-sm",
        )}
      >
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-full pr-2"
          aria-label={t("brand.name")}
        >
          <Logo size={scrolled ? 34 : 40} />
          <span className="hidden sm:flex flex-col leading-tight">
            <span className="font-editorial text-[15px] text-foreground">
              {t("brand.name")}
            </span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Est. 2016 · Manikganj
            </span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          <NavigationMenu>
            <NavigationMenuList className="gap-0.5">
              <NavItem to="/our-story">{t("nav.ourStory")}</NavItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger className="bg-transparent hover:bg-alabaster data-[state=open]:bg-alabaster text-sm font-medium rounded-full px-4">
                  {t("nav.ourWork")}
                </NavigationMenuTrigger>
                <NavigationMenuContent className="p-0">
                  <div className="grid w-[520px] grid-cols-2 gap-1 p-3">
                    <MegaLink
                      to="/our-work/old-age-home"
                      title={t("nav.oldAgeHome")}
                      desc="Dignified residence, meals, medical supervision, and companionship for elders."
                    />
                    <MegaLink
                      to="/our-work/medical-center"
                      title={t("nav.medicalCenter")}
                      desc="Free checkups, weekly physician visits, and physiotherapy for residents and villagers."
                    />
                    <MegaLink
                      to="/our-work/school"
                      title={t("nav.school")}
                      desc="Free English & computer training for women and disadvantaged youth."
                    />
                    <MegaLink
                      to="/our-work"
                      title={t("nav.ourWorkOverview")}
                      desc="See how our three wings interconnect into a single community."
                    />
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavItem to="/volunteer">{t("nav.volunteer")}</NavItem>
              <NavItem to="/news">{t("nav.news")}</NavItem>
              <NavItem to="/transparency">{t("nav.transparency")}</NavItem>
              <NavItem to="/contact">{t("nav.contact")}</NavItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        <div className="flex items-center gap-2">
          <AdminHeaderLink variant="desktop" />
          <LanguageToggle className="hidden md:inline-flex" />
          <CtaLink
            to="/donate"
            variant="donate"
            className="px-5 min-h-10 text-sm"
          >
            {t("nav.donate")}
          </CtaLink>
          <button
            type="button"
            aria-label={t("nav.openMenu")}
            onClick={() => setMobileOpen(true)}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/60 bg-alabaster/60 text-foreground hover:bg-alabaster"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </nav>

      <MobileNav open={mobileOpen} onOpenChange={setMobileOpen} />
    </header>
  );
}

function NavItem({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <NavigationMenuItem>
      <NavigationMenuLink asChild>
        <Link
          to={to}
          className="rounded-full px-4 py-2 text-sm font-medium text-foreground/80 hover:bg-alabaster hover:text-foreground transition-colors [&.active]:text-foreground [&.active]:bg-alabaster"
          activeProps={{ className: "active" }}
        >
          {children}
        </Link>
      </NavigationMenuLink>
    </NavigationMenuItem>
  );
}

function MegaLink({
  to,
  title,
  desc,
}: {
  to: string;
  title: string;
  desc: string;
}) {
  return (
    <NavigationMenuLink asChild>
      <Link
        to={to}
        className="group flex flex-col gap-1 rounded-2xl p-4 hover:bg-alabaster transition-colors"
      >
        <span className="font-editorial text-base text-foreground">
          {title}
        </span>
        <span className="text-xs leading-relaxed text-muted-foreground text-pretty">
          {desc}
        </span>
      </Link>
    </NavigationMenuLink>
  );
}

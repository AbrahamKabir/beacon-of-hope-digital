import { Link } from "@tanstack/react-router";
import { Container } from "@/components/common/Container";
import { Logo } from "@/components/brand/Logo";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Facebook, Instagram, Youtube, Mail, Phone, MessageCircle, LogIn } from "lucide-react";

export function SiteFooter() {
  const { t, dict } = useTranslation();
  const year = new Date().getFullYear();

  const explore: { to: string; label: string }[] = [
    { to: "/our-story", label: t("nav.ourStory") },
    { to: "/our-work/old-age-home", label: t("nav.oldAgeHome") },
    { to: "/our-work/medical-center", label: t("nav.medicalCenter") },
    { to: "/our-work/school", label: t("nav.school") },
    { to: "/volunteer", label: t("nav.volunteer") },
    { to: "/news", label: t("nav.news") },
    { to: "/transparency", label: t("nav.transparency") },
    { to: "/contact", label: t("nav.contact") },
  ];

  return (
    <footer className="mt-24 border-t border-border/60 bg-alabaster/70">
      <Container className="py-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5 flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <Logo size={54} />
              <div className="flex flex-col leading-tight">
                <span className="font-editorial text-xl">{dict.brand.name}</span>
                <span className="text-xs text-muted-foreground">
                  {dict.brand.tagline}
                </span>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground text-pretty">
              {t("footer.registration")}. {t("footer.address")}.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="mb-4 text-xs uppercase tracking-[0.2em] text-primary font-sans font-medium">
              {t("footer.quickLinks")}
            </h3>
            <ul className="flex flex-col gap-2">
              {explore.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-sm text-foreground/80 hover:text-foreground"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 flex flex-col gap-5">
            <div>
              <h3 className="mb-4 text-xs uppercase tracking-[0.2em] text-primary font-sans font-medium">
                {t("footer.getInTouch")}
              </h3>
              <ul className="flex flex-col gap-2 text-sm text-foreground/80">
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <a href="tel:+8801000000000" className="hover:text-foreground">+880 1000 000000</a>
                </li>
                <li className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <a
                    href="https://wa.me/8801000000000"
                    className="hover:text-foreground"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t("footer.whatsapp")}
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <a
                    href="mailto:info@abdulalishebashram.org"
                    className="hover:text-foreground"
                  >
                    info@abdulalishebashram.org
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-3 text-xs uppercase tracking-[0.2em] text-primary font-sans font-medium">
                {t("footer.followUs")}
              </h3>
              <div className="flex items-center gap-2">
                <SocialLink href="https://facebook.com" label="Facebook">
                  <Facebook className="h-4 w-4" aria-hidden="true" />
                </SocialLink>
                <SocialLink href="https://instagram.com" label="Instagram">
                  <Instagram className="h-4 w-4" aria-hidden="true" />
                </SocialLink>
                <SocialLink href="https://youtube.com" label="YouTube">
                  <Youtube className="h-4 w-4" aria-hidden="true" />
                </SocialLink>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground md:flex-row md:items-center">
          <span>
            © {year} {dict.brand.name}. {t("footer.rights")}
          </span>
          <span>Manikganj · Bangladesh</span>
        </div>
      </Container>
    </footer>
  );
}

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-canvas text-foreground/80 hover:text-foreground hover:bg-alabaster"
    >
      {children}
    </a>
  );
}

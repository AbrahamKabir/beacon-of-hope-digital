import { Link, useNavigate } from "@tanstack/react-router";
import { Container } from "@/components/common/Container";
import { Logo } from "@/components/brand/Logo";
import { useTranslation } from "@/i18n/LanguageProvider";
import { Facebook, Instagram, Youtube, Linkedin, Twitter, Mail, Phone, MessageCircle, LogIn, LogOut, Loader2 } from "lucide-react";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { siteSettingsQueryOptions } from "@/lib/site-settings.queries";
import { AccessibilityMenu } from "@/components/layout/AccessibilityMenu";



export function SiteFooter() {
  const { t, dict } = useTranslation();
  const navigate = useNavigate();
  const { session, loading } = useSession();
  const [signingOut, setSigningOut] = useState(false);
  const { data: settings } = useQuery(siteSettingsQueryOptions);
  const year = new Date().getFullYear();

  const primaryPhone = settings?.phones?.[0]?.value;
  const primaryEmail = settings?.emails?.[0]?.value ?? "info@abdulalishebashram.org";
  const socials = settings?.socials ?? {};


  async function handleSignOut() {
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
      navigate({ to: "/", replace: true });
    } finally {
      setSigningOut(false);
    }
  }



  const explore: { to: string; label: string }[] = [
    { to: "/our-story", label: t("nav.ourStory") },
    { to: "/our-work/old-age-home", label: t("nav.oldAgeHome") },
    { to: "/our-work/medical-center", label: t("nav.medicalCenter") },
    { to: "/our-work/school", label: t("nav.school") },
    { to: "/gallery", label: "Gallery" },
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
                {primaryPhone && (
                  <li className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    <a href={`tel:${primaryPhone.replace(/\s+/g, "")}`} className="hover:text-foreground">
                      {primaryPhone}
                    </a>
                  </li>
                )}
                {primaryPhone && (
                  <li className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    <a
                      href={`https://wa.me/${primaryPhone.replace(/[^0-9]/g, "")}`}
                      className="hover:text-foreground"
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {t("footer.whatsapp")}
                    </a>
                  </li>
                )}
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  <a href={`mailto:${primaryEmail}`} className="hover:text-foreground">
                    {primaryEmail}
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-3 text-xs uppercase tracking-[0.2em] text-primary font-sans font-medium">
                {t("footer.followUs")}
              </h3>
              <div className="flex items-center gap-2">
                {socials.facebook && (
                  <SocialLink href={socials.facebook} label="Facebook">
                    <Facebook className="h-4 w-4" aria-hidden="true" />
                  </SocialLink>
                )}
                {socials.instagram && (
                  <SocialLink href={socials.instagram} label="Instagram">
                    <Instagram className="h-4 w-4" aria-hidden="true" />
                  </SocialLink>
                )}
                {socials.youtube && (
                  <SocialLink href={socials.youtube} label="YouTube">
                    <Youtube className="h-4 w-4" aria-hidden="true" />
                  </SocialLink>
                )}
                {socials.linkedin && (
                  <SocialLink href={socials.linkedin} label="LinkedIn">
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                  </SocialLink>
                )}
                {socials.twitter && (
                  <SocialLink href={socials.twitter} label="Twitter">
                    <Twitter className="h-4 w-4" aria-hidden="true" />
                  </SocialLink>
                )}
                {!socials.facebook && !socials.instagram && !socials.youtube && !socials.linkedin && !socials.twitter && (
                  <span className="text-xs text-muted-foreground">Follow links coming soon.</span>
                )}
              </div>
            </div>
          </div>
        </div>


        <div className="mt-14 flex flex-col items-start justify-between gap-6 border-t border-border/60 pt-8 md:flex-row md:items-center">
          {loading ? (
            <div
              aria-hidden="true"
              className="inline-flex h-10 w-40 items-center rounded-full border border-border/60 bg-canvas/60 px-5"
            >
              <span className="h-2 w-24 animate-pulse rounded-full bg-border/80" />
            </div>
          ) : session ? (
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
              <span className="text-xs text-muted-foreground">
                Signed in as{" "}
                <span className="font-medium text-foreground">
                  {session.user.email}
                </span>
              </span>
              <Link
                to="/admin"
                className="text-xs font-medium text-primary hover:underline"
              >
                Open dashboard →
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                aria-label="Sign out of the content administration area"
                className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full border border-border/60 bg-canvas px-5 py-2.5 text-sm font-medium text-foreground shadow-clay-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 translate-x-[-120%] bg-gradient-to-r from-primary/0 via-primary/15 to-primary/0 transition-transform duration-700 ease-out group-hover:translate-x-[120%]"
                />
                <span
                  aria-hidden="true"
                  className="relative flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"
                >
                  {signingOut ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  )}
                </span>
                <span>{signingOut ? "Signing out…" : "Sign out"}</span>
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              aria-label="Sign in to the content administration area"
              className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full border border-border/60 bg-canvas px-5 py-2.5 text-sm font-medium text-foreground shadow-clay-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 translate-x-[-120%] bg-gradient-to-r from-primary/0 via-primary/15 to-primary/0 transition-transform duration-700 ease-out group-hover:translate-x-[120%]"
              />
              <span
                aria-hidden="true"
                className="relative flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"
              >
                <LogIn className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
              <span>Editor sign in</span>
            </Link>
          )}


          <div className="flex flex-col items-start gap-3 text-xs text-muted-foreground md:items-end">
            <AccessibilityMenu />
            <span>
              © {year} {dict.brand.name}. {t("footer.rights")}
            </span>
            <span>Manikganj · Bangladesh</span>
          </div>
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

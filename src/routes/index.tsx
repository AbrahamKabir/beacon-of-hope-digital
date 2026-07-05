import { createFileRoute } from "@tanstack/react-router";
import { Container } from "@/components/common/Container";
import { SectionHeading } from "@/components/common/SectionHeading";
import { CtaLink } from "@/components/common/CtaButton";
import { useTranslation } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { t } = useTranslation();
  return (
    <section className="relative overflow-hidden pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[70vh] bg-gradient-to-b from-alabaster to-transparent"
      />
      <Container className="pt-10 sm:pt-16 lg:pt-24">
        <div className="max-w-3xl flex flex-col gap-8">
          <SectionHeading
            as="h1"
            eyebrow={t("home.eyebrow")}
            title={t("home.title")}
            lede={t("home.lede")}
          />
          <div className="flex flex-wrap gap-3">
            <CtaLink to="/donate" variant="donate">
              {t("home.ctaDonate")}
            </CtaLink>
            <CtaLink to="/our-story" variant="ghost">
              {t("home.ctaLearn")}
            </CtaLink>
          </div>
          <p className="mt-8 max-w-xl text-sm text-muted-foreground">
            The full landing experience — Ken Burns hero, proverb section,
            documentary video, impact metrics, and founder spotlight — arrives
            in the next phase of this build.
          </p>
        </div>
      </Container>
    </section>
  );
}

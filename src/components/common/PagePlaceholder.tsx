import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";
import { useTranslation } from "@/i18n/LanguageProvider";
import type { ReactNode } from "react";

interface Props {
  eyebrow: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
}

export function PagePlaceholder({ eyebrow, title, lede }: Props) {
  const { t } = useTranslation();
  return (
    <section className="pb-24">
      <Container className="pt-8 sm:pt-14">
        <SectionHeading
          as="h1"
          eyebrow={eyebrow}
          title={title}
          lede={lede}
        />
        <div className="mt-14 rounded-3xl border border-border/60 bg-alabaster/60 p-8 shadow-clay-sm sm:p-12">
          <p className="font-editorial text-xl text-foreground/90">
            {t("common.comingSoon")}
          </p>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground text-pretty">
            {t("common.phasePlaceholder")}
          </p>
        </div>
      </Container>
    </section>
  );
}

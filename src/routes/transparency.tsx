import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Download, FileText } from "lucide-react";
import { Container } from "@/components/common/Container";
import { SectionHeading } from "@/components/common/SectionHeading";
import {
  annualReportsQueryOptions,
  pageSectionsQueryOptions,
} from "@/lib/content.queries";

export const Route = createFileRoute("/transparency")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(
        pageSectionsQueryOptions("transparency"),
      ),
      context.queryClient.ensureQueryData(annualReportsQueryOptions),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Transparency — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Annual reports, financial statements, and an honest account of how donations to Abdul Ali Shebashram are allocated.",
      },
      { property: "og:title", content: "Transparency — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "Downloadable annual reports and a plain-spoken account of how every donation is used.",
      },
    ],
  }),
  component: TransparencyPage,
});

function TransparencyPage() {
  const { data: sections } = useSuspenseQuery(
    pageSectionsQueryOptions("transparency"),
  );
  const { data: reports } = useSuspenseQuery(annualReportsQueryOptions);

  return (
    <section className="pb-24">
      <Container className="pt-8 sm:pt-14">
        <SectionHeading
          as="h1"
          eyebrow="Transparency"
          title="Honesty is the foundation of trust."
          lede="Every taka is accounted for. Our audited annual reports are published openly."
        />

        <div className="mt-14 grid gap-8 md:grid-cols-2">
          {sections.map((s) => (
            <div
              key={s.section_key}
              className="rounded-3xl border border-border/60 bg-alabaster/60 p-6 shadow-clay-sm sm:p-8"
            >
              {s.eyebrow ? (
                <p className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
                  {s.eyebrow}
                </p>
              ) : null}
              {s.title ? (
                <h2 className="mt-2 font-editorial text-2xl leading-tight">
                  {s.title}
                </h2>
              ) : null}
              {s.body ? (
                <p className="mt-3 text-sm leading-relaxed text-foreground/85 text-pretty">
                  {s.body}
                </p>
              ) : null}
            </div>
          ))}
        </div>

        <div className="mt-20">
          <h2 className="font-editorial text-3xl sm:text-4xl">
            Annual reports
          </h2>
          <ul className="mt-8 grid gap-4">
            {reports.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-4 rounded-3xl border border-border/60 bg-canvas p-5 shadow-clay-sm sm:flex-row sm:items-center sm:justify-between sm:p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-editorial text-xl">{r.title}</p>
                    {r.summary ? (
                      <p className="mt-1 max-w-xl text-sm text-muted-foreground text-pretty">
                        {r.summary}
                      </p>
                    ) : null}
                    {r.highlights.length > 0 ? (
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {r.highlights.slice(0, 3).map((h, i) => (
                          <li
                            key={i}
                            className="rounded-full bg-alabaster px-3 py-1 text-xs text-foreground/80"
                          >
                            {h}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
                {r.file_url ? (
                  <a
                    href={r.file_url}
                    className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background hover:bg-foreground/90"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download className="h-4 w-4" /> PDF
                  </a>
                ) : (
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">
                    Available on request
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

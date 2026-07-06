import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Container } from "@/components/common/Container";
import { SmartImage } from "@/components/common/SmartImage";
import { SectionHeading } from "@/components/common/SectionHeading";
import { newsPostsQueryOptions } from "@/lib/content.queries";
import { useSeoOverride } from "@/lib/use-seo-override";
import { buildSeoHead, loadSeo } from "@/lib/seo-head";

export const Route = createFileRoute("/news")({
  loader: async ({ context }) => {
    const [seo] = await Promise.all([
      loadSeo(context.queryClient, "/news"),
      context.queryClient.ensureQueryData(newsPostsQueryOptions),
    ]);
    return { seo };
  },
  head: ({ loaderData }) =>
    buildSeoHead(loaderData?.seo, {
      title: "News — Abdul Ali Shebashram",
      description:
        "Stories, announcements, and gallery updates from Abdul Ali Shebashram's campus and community programs.",
      path: "/news",
    }),
  component: NewsPage,
});

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function NewsPage() {
  const { data: posts } = useSuspenseQuery(newsPostsQueryOptions);
  useSeoOverride("/news");


  return (
    <section className="pb-24">
      <Container className="pt-8 sm:pt-14">
        <SectionHeading
          as="h1"
          eyebrow="News"
          title="Stories from the campus."
          lede="Announcements, program updates, and glimpses of daily life at Abdul Ali Shebashram."
        />

        <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <Link
              key={post.id}
              to="/news/$slug"
              params={{ slug: post.slug }}
              className="group flex flex-col overflow-hidden rounded-3xl border border-border/60 bg-canvas shadow-clay-sm transition hover:shadow-clay"
            >
              {post.cover_url ? (
                <SmartImage
                  src={post.cover_url}
                  alt={post.cover_alt ?? post.title}
                  priority={i === 0}
                  aspectClassName="aspect-[16/10]"
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="transition duration-700 group-hover:scale-[1.04]"
                />
              ) : null}
              <div className="flex flex-1 flex-col gap-3 p-6">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
                  {post.category ? (
                    <span className="text-primary">{post.category}</span>
                  ) : null}
                  {post.category ? <span>·</span> : null}
                  <time dateTime={post.published_at}>
                    {formatDate(post.published_at)}
                  </time>
                </div>
                <h2 className="font-editorial text-xl leading-snug text-balance">
                  {post.title}
                </h2>
                {post.excerpt ? (
                  <p className="text-sm text-muted-foreground text-pretty line-clamp-3">
                    {post.excerpt}
                  </p>
                ) : null}
                <span className="mt-auto pt-3 text-sm font-medium text-primary group-hover:underline">
                  Read story →
                </span>
              </div>
            </Link>
          ))}
        </div>

        {posts.length === 0 ? (
          <p className="mt-16 text-sm text-muted-foreground">
            No stories published yet. Check back soon.
          </p>
        ) : null}
      </Container>
    </section>
  );
}

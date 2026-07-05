import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Container } from "@/components/common/Container";
import { SectionHeading } from "@/components/common/SectionHeading";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PreviewBar } from "@/components/admin/PreviewBar";
import { getNewsPostsPreview } from "@/lib/content-preview.functions";

export const Route = createFileRoute("/_authenticated/admin/preview/news/")({
  component: NewsPreviewIndex,
});

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  } catch {
    return iso;
  }
}

function NewsPreviewIndex() {
  const fetchNews = useServerFn(getNewsPostsPreview);
  const q = useQuery({
    queryKey: ["preview", "news"],
    queryFn: () => fetchNews(),
    staleTime: 0,
  });

  return (
    <div className="min-h-screen">
      <PreviewBar onRefresh={() => q.refetch()} refetching={q.isFetching} label="Draft preview — News" />
      <section className="pb-24">
        <Container className="pt-8 sm:pt-14">
          <SectionHeading
            as="h1"
            eyebrow="News · Draft preview"
            title="All stories (published + drafts)."
            lede="Preview how upcoming stories will look on the public /news index before you flip them live."
          />
          {q.isLoading ? (
            <p className="mt-10 text-sm text-muted-foreground">Loading…</p>
          ) : (
            <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
              {q.data?.map((post) => (
                <Link
                  key={post.id}
                  to="/admin/preview/news/$slug"
                  params={{ slug: post.slug }}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-border/60 bg-canvas shadow-clay-sm transition hover:shadow-clay"
                >
                  {post.cover_url ? (
                    <div className="aspect-[16/10] overflow-hidden">
                      <img
                        src={post.cover_url}
                        alt={post.cover_alt ?? post.title}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[16/10] bg-muted" />
                  )}
                  <div className="flex flex-1 flex-col gap-3 p-6">
                    <div className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
                      <div className="flex items-center gap-2">
                        {post.category ? <span className="text-primary">{post.category}</span> : null}
                        {post.category ? <span>·</span> : null}
                        <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
                      </div>
                      <StatusBadge published={post.is_published} />
                    </div>
                    <h2 className="font-editorial text-xl leading-snug text-balance">{post.title}</h2>
                    {post.excerpt ? (
                      <p className="text-sm text-muted-foreground text-pretty line-clamp-3">{post.excerpt}</p>
                    ) : null}
                    <span className="mt-auto pt-3 text-sm font-medium text-primary group-hover:underline">
                      Preview story →
                    </span>
                  </div>
                </Link>
              ))}
              {q.data?.length === 0 && <p className="text-sm text-muted-foreground">No posts yet.</p>}
            </div>
          )}
        </Container>
      </section>
    </div>
  );
}

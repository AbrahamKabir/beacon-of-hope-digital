import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/common/Container";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PreviewBar } from "@/components/admin/PreviewBar";
import { getNewsPostsPreview } from "@/lib/content-preview.functions";

export const Route = createFileRoute("/_authenticated/admin/preview/news/$slug")({
  component: NewsDetailPreview,
  notFoundComponent: () => (
    <Container className="py-24 text-center">
      <h1 className="font-editorial text-3xl">Story not found.</h1>
      <Link to="/admin/preview/news" className="mt-6 inline-block text-primary underline">
        Back to News preview
      </Link>
    </Container>
  ),
});

function NewsDetailPreview() {
  const { slug } = Route.useParams();
  const fetchNews = useServerFn(getNewsPostsPreview);
  const q = useQuery({
    queryKey: ["preview", "news"],
    queryFn: () => fetchNews(),
    staleTime: 0,
  });

  const post = q.data?.find((p) => p.slug === slug);
  if (q.isSuccess && !post) throw notFound();

  const date = post
    ? new Date(post.published_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
    : "";

  return (
    <div className="min-h-screen">
      <PreviewBar onRefresh={() => q.refetch()} refetching={q.isFetching} label={`Draft preview — ${post?.title ?? "Story"}`} />
      {q.isLoading || !post ? (
        <p className="p-10 text-sm text-muted-foreground">Loading…</p>
      ) : (
        <article className="pb-24">
          <Container className="pt-8 sm:pt-12">
            <div className="flex items-center gap-3">
              <Link to="/admin/preview/news" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4" /> All stories
              </Link>
              <StatusBadge published={post.is_published} />
            </div>
            <div className="mt-6 flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
              {post.category ? <span className="text-primary">{post.category}</span> : null}
              {post.category ? <span>·</span> : null}
              <time dateTime={post.published_at}>{date}</time>
            </div>
            <h1 className="mt-4 max-w-3xl font-editorial text-4xl leading-[1.1] sm:text-5xl text-balance">{post.title}</h1>
            {post.excerpt ? (
              <p className="mt-4 max-w-2xl text-lg text-muted-foreground text-pretty">{post.excerpt}</p>
            ) : null}
          </Container>

          {post.cover_url ? (
            <Container className="mt-10">
              <div className="overflow-hidden rounded-3xl shadow-clay-sm">
                <img src={post.cover_url} alt={post.cover_alt ?? post.title} className="w-full object-cover" />
              </div>
            </Container>
          ) : null}

          {post.body ? (
            <Container className="mt-12 max-w-3xl">
              <div className="prose prose-neutral prose-lg max-w-none font-editorial leading-relaxed text-foreground/90">
                {post.body.split(/\n\n+/).map((p, i) => (
                  <p key={i} className="mb-5 text-pretty">
                    {p}
                  </p>
                ))}
              </div>
            </Container>
          ) : null}
        </article>
      )}
    </div>
  );
}

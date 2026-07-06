import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/common/Container";
import { SmartImage } from "@/components/common/SmartImage";
import { queryOptions } from "@tanstack/react-query";
import { getNewsPosts } from "@/lib/content.functions";

const allNewsQuery = queryOptions({
  queryKey: ["news-posts"],
  queryFn: () => getNewsPosts(),
  staleTime: 60_000,
});

export const Route = createFileRoute("/news/$slug")({
  loader: async ({ context, params }) => {
    const posts = await context.queryClient.ensureQueryData(allNewsQuery);
    const post = posts.find((p) => p.slug === params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [] };
    return {
      meta: [
        { title: `${loaderData.title} — Abdul Ali Shebashram` },
        {
          name: "description",
          content: loaderData.excerpt ?? loaderData.title,
        },
        {
          property: "og:title",
          content: `${loaderData.title} — Abdul Ali Shebashram`,
        },
        {
          property: "og:description",
          content: loaderData.excerpt ?? loaderData.title,
        },
        { property: "og:type", content: "article" },
        ...(loaderData.cover_url
          ? [
              { property: "og:image", content: loaderData.cover_url },
              { name: "twitter:image", content: loaderData.cover_url },
            ]
          : []),
      ],
    };
  },
  component: NewsDetail,
  notFoundComponent: () => (
    <Container className="py-24 text-center">
      <h1 className="font-editorial text-3xl">Story not found.</h1>
      <Link to="/news" className="mt-6 inline-block text-primary underline">
        Back to news
      </Link>
    </Container>
  ),
});

function NewsDetail() {
  const { slug } = Route.useParams();
  const { data: posts } = useSuspenseQuery(allNewsQuery);
  const post = posts.find((p) => p.slug === slug);
  if (!post) return null;

  const date = new Date(post.published_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <article className="pb-24">
      <Container className="pt-8 sm:pt-12">
        <Link
          to="/news"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> All stories
        </Link>
        <div className="mt-6 flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
          {post.category ? (
            <span className="text-primary">{post.category}</span>
          ) : null}
          {post.category ? <span>·</span> : null}
          <time dateTime={post.published_at}>{date}</time>
        </div>
        <h1 className="mt-4 max-w-3xl font-editorial text-4xl leading-[1.1] sm:text-5xl text-balance">
          {post.title}
        </h1>
        {post.excerpt ? (
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground text-pretty">
            {post.excerpt}
          </p>
        ) : null}
      </Container>

      {post.cover_url ? (
        <Container className="mt-10">
          <div className="overflow-hidden rounded-3xl shadow-clay-sm">
            <SmartImage
              src={post.cover_url}
              alt={post.cover_alt ?? post.title}
              priority
              aspectClassName="aspect-[16/9]"
              sizes="(min-width: 1024px) 960px, 100vw"
            />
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
  );
}

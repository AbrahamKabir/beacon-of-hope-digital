import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Save, Trash2, ChevronDown, ChevronRight, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { MediaUrlField } from "@/components/admin/MediaPicker";
import {
  Field,
  TextInput,
  TextArea,
  PrimaryButton,
  DestructiveButton,
  GhostButton,
} from "@/components/admin/CmsForm";
import { PublishConfirm } from "@/components/admin/PublishConfirm";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { newsSchema, type NewsInput } from "@/lib/cms-schemas";
import { useZodDraft } from "@/lib/use-zod-draft";

interface NewsPost extends NewsInput {
  id: string;
}

import { RoleGate } from "@/components/admin/RoleGate";

export const Route = createFileRoute("/_authenticated/admin/content/news")({
  component: () => (
    <RoleGate allow={["admin", "editor"]} label="Editor">
      <NewsEditor />
    </RoleGate>
  ),
});

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function NewsEditor() {
  const qc = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);

  const q = useQuery({
    queryKey: ["admin", "news"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("news_posts")
        .select("*")
        .order("published_at", { ascending: false });
      if (error) throw error;
      return data as NewsPost[];
    },
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "news"] });
    qc.invalidateQueries({ queryKey: ["news-posts"] });
    qc.invalidateQueries({ queryKey: ["preview", "news"] });
  };

  const add = useMutation({
    mutationFn: async () => {
      const slug = `draft-${Date.now().toString(36)}`;
      const { data, error } = await supabase
        .from("news_posts")
        .insert({ slug, title: "Untitled draft", is_published: false })
        .select()
        .single();
      if (error) throw error;
      return data as NewsPost;
    },
    onSuccess: (p) => {
      toast.success("Draft created");
      setOpenId(p.id);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <section aria-labelledby="news-title">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-primary/70">News</p>
          <h1 id="news-title" className="mt-1 font-editorial text-3xl">News posts</h1>
          <p className="text-sm text-muted-foreground">Announcements and stories on /news.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/preview/news"
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
          >
            <ExternalLink className="h-3 w-3" /> Preview
          </Link>
          <motion.div whileTap={{ scale: 0.96 }}>
            <PrimaryButton onClick={() => add.mutate()} disabled={add.isPending}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> New post
            </PrimaryButton>
          </motion.div>
        </div>
      </header>

      {q.isLoading ? (
        <p className="mt-8 text-sm text-muted-foreground">Loading…</p>
      ) : (
        <ul className="mt-6 space-y-3">
          <AnimatePresence initial={false}>
            {q.data?.map((p) => (
              <NewsRow
                key={p.id}
                post={p}
                open={openId === p.id}
                onToggle={() => setOpenId(openId === p.id ? null : p.id)}
                onChange={invalidate}
              />
            ))}
          </AnimatePresence>
          {q.data?.length === 0 && (
            <li className="rounded-2xl border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
              No posts yet — create your first draft above.
            </li>
          )}
        </ul>
      )}
    </section>
  );
}

function NewsRow({
  post,
  open,
  onToggle,
  onChange,
}: {
  post: NewsPost;
  open: boolean;
  onToggle: () => void;
  onChange: () => void;
}) {
  const { draft, set, setDraft, errors, dirty, validateNow, reset } = useZodDraft<NewsInput>(
    {
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      body: post.body,
      cover_url: post.cover_url,
      cover_alt: post.cover_alt,
      category: post.category,
      published_at: post.published_at,
      is_published: post.is_published,
    },
    newsSchema,
  );
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const parsed = validateNow();
    if (!parsed) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("news_posts").update(parsed).eq("id", post.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else {
      toast.success(`Saved “${parsed.title}”`);
      reset(parsed);
      onChange();
    }
  };

  const flipPublish = async (next: boolean) => {
    const { error } = await supabase.from("news_posts").update({ is_published: next }).eq("id", post.id);
    if (error) throw error;
    toast.success(next ? "Post published" : "Post unpublished");
    onChange();
  };

  const remove = async () => {
    if (!confirm(`Delete post "${post.title}"?`)) return;
    const { error } = await supabase.from("news_posts").delete().eq("id", post.id);
    if (error) toast.error(error.message);
    else {
      toast.success("Post deleted");
      onChange();
    }
  };

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ type: "spring", stiffness: 340, damping: 28 }}
      className="overflow-hidden rounded-2xl border border-border/60 bg-canvas shadow-clay-sm"
    >
      <div className="flex w-full items-center justify-between gap-3 px-5 py-3">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`news-${post.id}-panel`}
          className="flex flex-1 items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
        >
          {open ? <ChevronDown className="h-4 w-4" aria-hidden="true" /> : <ChevronRight className="h-4 w-4" aria-hidden="true" />}
          <div>
            <p className="font-editorial text-lg">{post.title}</p>
            <p className="text-xs text-muted-foreground">
              /news/{post.slug} · {new Date(post.published_at).toLocaleDateString()}
              {post.category ? ` · ${post.category}` : ""}
            </p>
          </div>
        </button>
        <PublishConfirm published={post.is_published} onConfirm={flipPublish} itemLabel={`post “${post.title}”`} />
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`news-${post.id}-panel`}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
            className="border-t border-border/40"
          >
            <div className="grid gap-4 p-5 md:grid-cols-2">
              <Field label="Title" error={errors.title}>
                <TextInput
                  value={draft.title}
                  invalid={!!errors.title}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      title: e.target.value,
                      slug: d.slug.startsWith("draft-") ? slugify(e.target.value) : d.slug,
                    }))
                  }
                />
              </Field>
              <Field label="Slug (URL)" error={errors.slug}>
                <TextInput
                  value={draft.slug}
                  invalid={!!errors.slug}
                  onChange={(e) => set("slug", slugify(e.target.value))}
                />
              </Field>
              <Field label="Category" error={errors.category}>
                <TextInput
                  value={draft.category ?? ""}
                  invalid={!!errors.category}
                  onChange={(e) => set("category", e.target.value || null)}
                />
              </Field>
              <Field label="Publish date" error={errors.published_at}>
                <TextInput
                  type="datetime-local"
                  value={draft.published_at.slice(0, 16)}
                  invalid={!!errors.published_at}
                  onChange={(e) => set("published_at", new Date(e.target.value).toISOString())}
                />
              </Field>
              <div className="md:col-span-2">
                <Field label="Cover image URL" error={errors.cover_url}>
                  <MediaUrlField
                    label="Cover image URL"
                    value={draft.cover_url ?? ""}
                    onChange={(url) => set("cover_url", url || null)}
                  />
                </Field>
              </div>
              <Field label="Cover alt text" error={errors.cover_alt}>
                <TextInput
                  value={draft.cover_alt ?? ""}
                  invalid={!!errors.cover_alt}
                  onChange={(e) => set("cover_alt", e.target.value || null)}
                />
              </Field>
              <div className="md:col-span-2">
                <Field label="Excerpt" error={errors.excerpt}>
                  <TextArea
                    rows={2}
                    value={draft.excerpt ?? ""}
                    invalid={!!errors.excerpt}
                    onChange={(e) => set("excerpt", e.target.value || null)}
                  />
                </Field>
              </div>
              <div className="md:col-span-2">
                <Field label="Body (markdown)" error={errors.body}>
                  <TextArea
                    rows={12}
                    value={draft.body ?? ""}
                    invalid={!!errors.body}
                    onChange={(e) => set("body", e.target.value || null)}
                  />
                </Field>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border/40 bg-alabaster/40 px-5 py-3">
              <DestructiveButton onClick={remove}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
              </DestructiveButton>
              <div className="flex items-center gap-3">
                <StatusBadge published={post.is_published} />
                <AnimatePresence>
                  {dirty && (
                    <motion.span
                      initial={{ opacity: 0, x: 6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-[11px] uppercase tracking-wider text-muted-foreground"
                    >
                      Unsaved changes
                    </motion.span>
                  )}
                </AnimatePresence>
                <GhostButton onClick={() => reset()}>Reset</GhostButton>
                <motion.div whileTap={{ scale: 0.97 }}>
                  <PrimaryButton onClick={save} disabled={!dirty || saving}>
                    <Save className="h-3.5 w-3.5" aria-hidden="true" /> {saving ? "Saving…" : "Save"}
                  </PrimaryButton>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

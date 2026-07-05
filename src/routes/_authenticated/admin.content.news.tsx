import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Save, Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MediaUrlField } from "@/components/admin/MediaPicker";
import { Field, TextInput, TextArea, Toggle, PrimaryButton, DestructiveButton, GhostButton, StatusLine } from "@/components/admin/CmsForm";

interface NewsPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  cover_url: string | null;
  cover_alt: string | null;
  category: string | null;
  published_at: string;
  is_published: boolean;
}

export const Route = createFileRoute("/_authenticated/admin/content/news")({
  component: NewsEditor,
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
  const [status, setStatus] = useState<{ tone: "info" | "success" | "error"; msg: string } | null>(null);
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
    qc.invalidateQueries({ queryKey: ["news"] });
  };

  const add = useMutation({
    mutationFn: async () => {
      const slug = `draft-${Date.now().toString(36)}`;
      const { data, error } = await supabase
        .from("news_posts")
        .insert({
          slug,
          title: "Untitled draft",
          is_published: false,
        })
        .select()
        .single();
      if (error) throw error;
      return data as NewsPost;
    },
    onSuccess: (p) => {
      setStatus({ tone: "success", msg: "Draft created." });
      setOpenId(p.id);
      invalidate();
    },
    onError: (e: Error) => setStatus({ tone: "error", msg: e.message }),
  });

  return (
    <section aria-labelledby="news-title">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="news-title" className="font-editorial text-2xl">News posts</h1>
          <p className="text-sm text-muted-foreground">Announcements and stories on /news.</p>
        </div>
        <PrimaryButton onClick={() => add.mutate()} disabled={add.isPending}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" /> New post
        </PrimaryButton>
      </header>
      {status && (
        <div className="mt-3">
          <StatusLine tone={status.tone}>{status.msg}</StatusLine>
        </div>
      )}
      <ul className="mt-6 space-y-3">
        {q.data?.map((p) => (
          <NewsRow
            key={p.id}
            post={p}
            open={openId === p.id}
            onToggle={() => setOpenId(openId === p.id ? null : p.id)}
            onChange={invalidate}
            onStatus={setStatus}
          />
        ))}
        {q.data?.length === 0 && (
          <li className="rounded-2xl border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
            No posts yet — create your first draft above.
          </li>
        )}
      </ul>
    </section>
  );
}

function NewsRow({
  post,
  open,
  onToggle,
  onChange,
  onStatus,
}: {
  post: NewsPost;
  open: boolean;
  onToggle: () => void;
  onChange: () => void;
  onStatus: (s: { tone: "info" | "success" | "error"; msg: string }) => void;
}) {
  const [draft, setDraft] = useState<NewsPost>(post);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("news_posts")
      .update({
        slug: draft.slug,
        title: draft.title,
        excerpt: draft.excerpt,
        body: draft.body,
        cover_url: draft.cover_url,
        cover_alt: draft.cover_alt,
        category: draft.category,
        published_at: draft.published_at,
        is_published: draft.is_published,
      })
      .eq("id", post.id);
    setSaving(false);
    if (error) onStatus({ tone: "error", msg: error.message });
    else {
      onStatus({ tone: "success", msg: `Saved "${draft.title}".` });
      onChange();
    }
  };

  const remove = async () => {
    if (!confirm(`Delete post "${post.title}"?`)) return;
    const { error } = await supabase.from("news_posts").delete().eq("id", post.id);
    if (error) onStatus({ tone: "error", msg: error.message });
    else {
      onStatus({ tone: "success", msg: "Post deleted." });
      onChange();
    }
  };

  return (
    <li className="rounded-2xl border border-border/60 bg-canvas shadow-clay-sm">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`news-${post.id}-panel`}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
      >
        <div className="flex items-center gap-3">
          {open ? <ChevronDown className="h-4 w-4" aria-hidden="true" /> : <ChevronRight className="h-4 w-4" aria-hidden="true" />}
          <div>
            <p className="font-editorial text-lg">{post.title}</p>
            <p className="text-xs text-muted-foreground">
              /news/{post.slug} · {new Date(post.published_at).toLocaleDateString()}
              {post.category ? ` · ${post.category}` : ""}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider ${
            post.is_published ? "bg-emerald-500/10 text-emerald-700" : "bg-muted text-muted-foreground"
          }`}
        >
          {post.is_published ? "Published" : "Draft"}
        </span>
      </button>
      {open && (
        <div id={`news-${post.id}-panel`} className="border-t border-border/40 p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Title">
              <TextInput
                value={draft.title}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    title: e.target.value,
                    slug: d.slug.startsWith("draft-") ? slugify(e.target.value) : d.slug,
                  }))
                }
              />
            </Field>
            <Field label="Slug (URL)">
              <TextInput value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: slugify(e.target.value) })} />
            </Field>
            <Field label="Category">
              <TextInput
                value={draft.category ?? ""}
                onChange={(e) => setDraft({ ...draft, category: e.target.value || null })}
              />
            </Field>
            <Field label="Publish date">
              <TextInput
                type="datetime-local"
                value={draft.published_at.slice(0, 16)}
                onChange={(e) => setDraft({ ...draft, published_at: new Date(e.target.value).toISOString() })}
              />
            </Field>
            <div className="md:col-span-2">
              <MediaUrlField
                label="Cover image URL"
                value={draft.cover_url ?? ""}
                onChange={(url) => setDraft({ ...draft, cover_url: url })}
              />
            </div>
            <Field label="Cover alt text">
              <TextInput
                value={draft.cover_alt ?? ""}
                onChange={(e) => setDraft({ ...draft, cover_alt: e.target.value || null })}
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Excerpt">
                <TextArea
                  rows={2}
                  value={draft.excerpt ?? ""}
                  onChange={(e) => setDraft({ ...draft, excerpt: e.target.value || null })}
                />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Body (markdown)">
                <TextArea
                  rows={12}
                  value={draft.body ?? ""}
                  onChange={(e) => setDraft({ ...draft, body: e.target.value || null })}
                />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Toggle
                checked={draft.is_published}
                onChange={(v) => setDraft({ ...draft, is_published: v })}
                label={draft.is_published ? "Published" : "Draft"}
              />
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <DestructiveButton onClick={remove}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
            </DestructiveButton>
            <div className="flex items-center gap-2">
              <GhostButton onClick={() => setDraft(post)}>Reset</GhostButton>
              <PrimaryButton onClick={save} disabled={saving}>
                <Save className="h-3.5 w-3.5" aria-hidden="true" /> {saving ? "Saving…" : "Save"}
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

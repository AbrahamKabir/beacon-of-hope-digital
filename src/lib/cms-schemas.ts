import { z } from "zod";

/** Shared Zod schemas for CMS editors. Every field carries a helpful message
 *  so `useZodDraft` can surface inline errors without extra wiring. */

const url = z
  .string()
  .trim()
  .refine((v) => v === "" || /^(https?:\/\/|\/)/i.test(v), {
    message: "Must start with http(s):// or /",
  });

const requiredUrl = z
  .string()
  .trim()
  .min(1, { message: "Image URL is required" })
  .refine((v) => /^(https?:\/\/|\/)/i.test(v), {
    message: "Must start with http(s):// or /",
  });

const order = z
  .number({ invalid_type_error: "Order must be a number" })
  .int({ message: "Whole numbers only" })
  .min(0, { message: "Order can't be negative" });

const slug = z
  .string()
  .trim()
  .min(1, { message: "Slug is required" })
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "Lowercase letters, numbers, and hyphens only",
  });

export const heroSlideSchema = z.object({
  title: z.string().trim().min(1, { message: "Title is required" }).max(120),
  eyebrow: z.string().trim().max(60).nullable(),
  subtitle: z.string().trim().max(400).nullable(),
  image_url: requiredUrl,
  image_alt: z.string().trim().min(1, { message: "Alt text is required for accessibility" }).max(200),
  cta_label: z.string().trim().max(40).nullable(),
  cta_href: url.nullable(),
  order_index: order,
  is_published: z.boolean(),
});

export const homeSectionSchema = z.object({
  section_key: z.string().min(1),
  eyebrow: z.string().trim().max(60).nullable(),
  title: z.string().trim().max(160).nullable(),
  body: z.string().trim().max(2000).nullable(),
  media_url: url.nullable(),
  media_alt: z.string().trim().max(200).nullable(),
  cta_label: z.string().trim().max(40).nullable(),
  cta_href: url.nullable(),
  is_published: z.boolean(),
});

export const metricSchema = z.object({
  label: z.string().trim().min(1, { message: "Label is required" }).max(60),
  value: z
    .number({ invalid_type_error: "Must be a number" })
    .min(0, { message: "Must be zero or positive" }),
  suffix: z.string().trim().max(8).nullable(),
  description: z.string().trim().max(240).nullable(),
  order_index: order,
  is_published: z.boolean(),
});

export const founderSchema = z.object({
  name: z.string().trim().min(1, { message: "Name is required" }).max(120),
  role: z.string().trim().max(120).nullable(),
  portrait_url: url.nullable(),
  portrait_alt: z.string().trim().max(200).nullable(),
  short_bio: z.string().trim().max(400).nullable(),
  full_bio: z.string().trim().max(8000).nullable(),
  born_on: z.string().trim().max(40).nullable(),
  birthplace: z.string().trim().max(120).nullable(),
  is_active: z.boolean(),
});

export const programSchema = z.object({
  name: z.string().trim().min(1, { message: "Name is required" }).max(120),
  slug,
  tagline: z.string().trim().max(160).nullable(),
  hero_image_url: url.nullable(),
  hero_image_alt: z.string().trim().max(200).nullable(),
  body: z.string().trim().max(20000).nullable(),
  order_index: order,
  is_published: z.boolean(),
});

export const newsSchema = z.object({
  title: z.string().trim().min(1, { message: "Title is required" }).max(160),
  slug,
  excerpt: z.string().trim().max(400).nullable(),
  body: z.string().trim().max(50000).nullable(),
  cover_url: url.nullable(),
  cover_alt: z.string().trim().max(200).nullable(),
  category: z.string().trim().max(60).nullable(),
  published_at: z.string(),
  is_published: z.boolean(),
});

export type HeroSlideInput = z.infer<typeof heroSlideSchema>;
export type HomeSectionInput = z.infer<typeof homeSectionSchema>;
export type MetricInput = z.infer<typeof metricSchema>;
export type FounderInput = z.infer<typeof founderSchema>;
export type ProgramInput = z.infer<typeof programSchema>;
export type NewsInput = z.infer<typeof newsSchema>;

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** Validate an object against a Zod schema, returning inline errors keyed by field. */
export function validate<T>(schema: z.ZodType<T>, data: unknown): { ok: true; data: T } | { ok: false; errors: FieldErrors<T> } {
  const res = schema.safeParse(data);
  if (res.success) return { ok: true, data: res.data };
  const errors: FieldErrors<T> = {};
  for (const issue of res.error.issues) {
    const key = issue.path[0] as keyof T;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}

import { z } from "astro/zod";

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase kebab-case.");

const isoDate = z.preprocess((value) => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getUTCFullYear();
    const month = String(value.getUTCMonth() + 1).padStart(2, "0");
    const day = String(value.getUTCDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  return value;
}, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"));

export const sourceSchema = z.object({
  title: z.string().trim().min(1, "A source needs a title."),
  url: z.url().optional(),
  note: z.string().trim().min(1).optional(),
});

export const postSchema = z
  .object({
    title: z.string().trim().min(1),
    date: isoDate,
    summary: z.string().trim().min(1),
    tags: z.array(slug).min(1, "Add at least one tag."),
    slug,
    author: z.string().trim().min(1).default("Vihanga Sathsara"),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    sources: z.array(sourceSchema).default([]),
  })
  .check((ctx) => {
    const tags = ctx.value.tags;
    if (new Set(tags).size !== tags.length) {
      ctx.issues.push({
        code: "custom",
        message: "Tags must be unique.",
        path: ["tags"],
        input: tags,
      });
    }

    if (!ctx.value.draft && ctx.value.sources.length === 0) {
      ctx.issues.push({
        code: "custom",
        message:
          "A published post must list at least one source. Add a sources entry, or set draft: true.",
        path: ["sources"],
        input: ctx.value.sources,
      });
    }
  });

export type PostFrontmatter = z.infer<typeof postSchema>;

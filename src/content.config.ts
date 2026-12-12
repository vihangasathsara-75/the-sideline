import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { createPostSchema } from "./lib/post-schema";

const posts = defineCollection({
  loader: glob({
    base: "./content/posts",
    pattern: "**/index.mdx",
  }),
  schema: ({ image }) => createPostSchema(image().optional()),
});

export const collections = { posts };

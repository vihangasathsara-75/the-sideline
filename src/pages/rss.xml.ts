import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { site } from "../config";
import { categoryLabel } from "../lib/categories";
import { getPublishedPosts } from "../lib/posts";
import { seriesLabel } from "../lib/series";
import { tagLabel } from "../lib/tags";

export const GET: APIRoute = async (context) => {
  const origin = context.site ?? new URL("https://thesideline.example");
  const siteRoot = new URL(import.meta.env.BASE_URL, origin).href;
  const posts = await getPublishedPosts();

  return rss({
    title: site.name,
    description: `${site.tagline} A cricket blog by ${site.author}.`,
    site: siteRoot,
    trailingSlash: true,
    xmlns: { dc: "http://purl.org/dc/elements/1.1/" },
    customData: "<language>en-lk</language>",
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.summary,
      pubDate: new Date(`${post.data.date}T12:00:00+05:30`),
      link: new URL(`posts/${post.id}/`, siteRoot).href,
      categories: uniqueLabels(post),
      customData: `<dc:creator>${escapeXml(post.data.author)}</dc:creator>`,
    })),
  });
};

function uniqueLabels(post: {
  data: { category?: string; series?: string; tags: string[] };
}): string[] {
  const labels = [
    post.data.category ? categoryLabel(post.data.category) : undefined,
    post.data.series ? seriesLabel(post.data.series) : undefined,
    ...post.data.tags.map((tag) => tagLabel(tag)),
  ].filter((label): label is string => Boolean(label));
  return [...new Set(labels)];
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

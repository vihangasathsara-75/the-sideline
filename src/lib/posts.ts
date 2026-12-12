import { getCollection, type CollectionEntry } from "astro:content";
import { compareByDateDesc } from "./format";
import { visiblePosts } from "./select.ts";

export { featuredPost, groupPosts, relatedPosts, visiblePosts } from "./select.ts";

export type Post = CollectionEntry<"posts">;

function includeDrafts(): boolean {
  return __INCLUDE_DRAFTS__;
}

export function postBody(post: Post): string {
  const withBody = post as Post & { body?: unknown };
  return typeof withBody.body === "string" ? withBody.body : "";
}

export async function getAllPosts(): Promise<Post[]> {
  const posts = await getCollection("posts");

  for (const post of posts) {
    if (!post.data.draft && post.data.sources.length === 0) {
      throw new Error(
        `Cannot publish "${post.id}": a post with draft: false must list at least one source.`,
      );
    }
    if (post.data.slug !== post.id) {
      throw new Error(
        `Post id "${post.id}" does not match its slug "${post.data.slug}". The slug is the public URL.`,
      );
    }
  }

  return posts;
}

export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getAllPosts();
  return visiblePosts(posts, includeDrafts()).sort((a, b) => compareByDateDesc(a.data, b.data));
}

export function postsByTag(posts: Post[]): Map<string, Post[]> {
  const grouped = new Map<string, Post[]>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const list = grouped.get(tag) ?? [];
      list.push(post);
      grouped.set(tag, list);
    }
  }
  for (const list of grouped.values()) {
    list.sort((a, b) => compareByDateDesc(a.data, b.data));
  }
  return new Map([...grouped.entries()].sort((a, b) => a[0].localeCompare(b[0], "en")));
}

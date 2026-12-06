import { compareByDateDesc } from "./format.ts";

export interface SelectablePost {
  id: string;
  data: {
    date: string;
    title: string;
    tags: string[];
    category?: string;
    series?: string;
    featured?: boolean;
    draft?: boolean;
  };
}

export function visiblePosts<T extends { data: { draft?: boolean } }>(
  posts: T[],
  includeDrafts: boolean,
): T[] {
  if (includeDrafts) return posts;
  return posts.filter((post) => post.data.draft !== true);
}

export function featuredPost<T extends SelectablePost>(posts: T[]): T | undefined {
  if (posts.length === 0) return undefined;
  const flagged = posts.filter((post) => post.data.featured);
  const pool = flagged.length > 0 ? flagged : posts;
  return [...pool].sort((a, b) => compareByDateDesc(a.data, b.data))[0];
}

export function groupPosts<T extends SelectablePost>(
  posts: T[],
  key: (post: T) => string | undefined,
): Map<string, T[]> {
  const grouped = new Map<string, T[]>();
  for (const post of posts) {
    const name = key(post);
    if (!name) continue;
    const list = grouped.get(name) ?? [];
    list.push(post);
    grouped.set(name, list);
  }
  for (const list of grouped.values()) {
    list.sort((a, b) => compareByDateDesc(a.data, b.data));
  }
  return grouped;
}

function relatedScore(current: SelectablePost, post: SelectablePost): number {
  let score = 0;
  if (current.data.series && post.data.series === current.data.series) score += 3;
  if (current.data.category && post.data.category === current.data.category) score += 2;
  for (const tag of post.data.tags) {
    if (current.data.tags.includes(tag)) score += 1;
  }
  return score;
}

export function relatedPosts<T extends SelectablePost>(current: T, posts: T[], limit = 3): T[] {
  return posts
    .filter((post) => post.id !== current.id)
    .map((post) => ({ post, score: relatedScore(current, post) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (a.score !== b.score) return b.score - a.score;
      return compareByDateDesc(a.post.data, b.post.data);
    })
    .slice(0, limit)
    .map((entry) => entry.post);
}

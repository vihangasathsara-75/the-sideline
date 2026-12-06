import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { featuredPost, groupPosts, relatedPosts, visiblePosts, type SelectablePost } from "./select.ts";

function post(
  id: string,
  data: Partial<SelectablePost["data"]> & Pick<SelectablePost["data"], "date" | "title">,
): SelectablePost {
  return {
    id,
    data: {
      tags: [],
      ...data,
    },
  };
}

describe("visible posts", () => {
  const posts = [
    post("published", { date: "2026-12-04", title: "Published", draft: false }),
    post("draft", { date: "2026-12-04", title: "Draft", draft: true }),
  ];

  it("hides drafts from the public site", () => {
    assert.deepEqual(
      visiblePosts(posts, false).map((entry) => entry.id),
      ["published"],
    );
  });

  it("keeps drafts when a local preview asks for them", () => {
    assert.deepEqual(
      visiblePosts(posts, true).map((entry) => entry.id),
      ["published", "draft"],
    );
  });
});

describe("featured and related posts", () => {
  const posts = [
    post("welcome", {
      date: "2026-12-04",
      title: "Welcome",
      tags: ["notebook"],
      featured: true,
    }),
    post("galle", {
      date: "2023-04-17",
      title: "Galle",
      tags: ["players", "sri-lanka"],
      category: "moments",
      series: "beyond-the-scorecard",
    }),
    post("partnership", {
      date: "2026-11-25",
      title: "Partnership",
      tags: ["players", "sri-lanka"],
      category: "moments",
      series: "beyond-the-scorecard",
    }),
    post("kallis", {
      date: "2026-11-25",
      title: "Kallis",
      tags: ["players"],
      category: "players",
      series: "beyond-the-scorecard",
    }),
  ];

  it("uses the latest featured essay as the lead", () => {
    assert.equal(featuredPost(posts)?.id, "welcome");
  });

  it("falls back to the latest essay when none is featured", () => {
    const plain = posts.map((entry) => ({ ...entry, data: { ...entry.data, featured: false } }));
    assert.equal(featuredPost(plain)?.id, "welcome");
  });

  it("groups only posts that have the key, latest first", () => {
    const moments = groupPosts(posts, (entry) => entry.data.category).get("moments");
    assert.deepEqual(
      moments?.map((entry) => entry.id),
      ["partnership", "galle"],
    );
    assert.equal(groupPosts(posts, (entry) => entry.data.category).has("history"), false);
  });

  it("links essays that share a series, category, or tag, and skips the rest", () => {
    const galle = posts[1];
    assert.ok(galle);
    assert.deepEqual(
      relatedPosts(galle, posts).map((entry) => entry.id),
      ["partnership", "kallis"],
    );
    const welcome = posts[0];
    assert.ok(welcome);
    assert.deepEqual(relatedPosts(welcome, posts), []);
  });
});

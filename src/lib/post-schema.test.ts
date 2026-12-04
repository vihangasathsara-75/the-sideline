import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { postSchema } from "./post-schema.ts";

const published = {
  title: "Welcome",
  date: "2026-12-04",
  summary: "A notebook.",
  tags: ["notebook"],
  slug: "welcome",
  sources: [{ title: "Editorial note", note: "No cricket figures." }],
};

describe("post schema", () => {
  it("publishes a post that lists a source", () => {
    const parsed = postSchema.parse(published);
    assert.equal(parsed.draft, false);
    assert.equal(parsed.author, "Vihanga Sathsara");
    assert.equal(parsed.date, "2026-12-04");
  });

  it("fails a published post with no sources", () => {
    const result = postSchema.safeParse({ ...published, sources: [] });
    assert.equal(result.success, false);
    if (!result.success) {
      assert.match(result.error.issues.map((issue) => issue.message).join(" "), /at least one source/);
    }
  });

  it("fails a published post when sources is omitted", () => {
    const { sources: _sources, ...withoutSources } = published;
    const result = postSchema.safeParse(withoutSources);
    assert.equal(result.success, false);
  });

  it("allows a draft with no sources", () => {
    const parsed = postSchema.parse({ ...published, draft: true, sources: [] });
    assert.equal(parsed.draft, true);
    assert.deepEqual(parsed.sources, []);
  });

  it("rejects a blank source title and a duplicate tag", () => {
    assert.equal(
      postSchema.safeParse({
        ...published,
        sources: [{ title: "   " }],
      }).success,
      false,
    );
    assert.equal(
      postSchema.safeParse({
        ...published,
        tags: ["stats", "stats"],
      }).success,
      false,
    );
  });

  it("accepts a YAML date object as YYYY-MM-DD", () => {
    const parsed = postSchema.parse({
      ...published,
      date: new Date("2026-12-04T00:00:00.000Z"),
    });
    assert.equal(parsed.date, "2026-12-04");
  });
});

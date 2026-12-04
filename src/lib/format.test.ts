import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { compareByDateDesc, formatDate } from "./format.ts";
import { joinBase } from "./paths.ts";
import { countWords, readingTimeLabel, readingTimeMinutes } from "./reading-time.ts";

describe("dates and paths", () => {
  it("formats a date without shifting the day", () => {
    assert.equal(formatDate("2026-12-04"), "4 December 2026");
    assert.equal(formatDate("2026-11-25"), "25 November 2026");
  });

  it("sorts later dates first", () => {
    const later = { date: "2026-12-04", title: "B" };
    const earlier = { date: "2026-11-25", title: "A" };
    assert.ok(compareByDateDesc(later, earlier) < 0);
  });

  it("joins a base path without doubling the prefix or trailing-slashing a file", () => {
    assert.equal(joinBase("/", "/posts/welcome/"), "/posts/welcome/");
    assert.equal(joinBase("/the-sideline/", "/rss.xml"), "/the-sideline/rss.xml");
    assert.equal(joinBase("/the-sideline", "/"), "/the-sideline/");
  });
});

describe("reading time", () => {
  it("ignores imports and component tags", () => {
    const markdown = `import Chart from "@components/BarChart.astro";\n\nEight hundred wickets.\n<KeyNumbers items={[{ value: "800" }]} />\n`;
    assert.equal(countWords(markdown), 3);
    assert.equal(readingTimeMinutes("word ".repeat(200)), 1);
    assert.equal(readingTimeLabel(1), "1 min read");
    assert.equal(readingTimeLabel(4), "4 min read");
  });
});

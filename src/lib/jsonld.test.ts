import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { articleGraph, colomboNoon, websiteGraph } from "./jsonld.ts";

describe("structured data", () => {
  it("keeps a Colombo publication date on the same calendar day", () => {
    assert.equal(colomboNoon("2023-04-17"), "2023-04-17T12:00:00+05:30");
  });

  it("describes the home page as a website published by the organisation", () => {
    const graph = websiteGraph({
      url: "https://the-sideline.pages.dev/",
      name: "The Sideline",
      description: "A cricket notebook.",
      lang: "en",
      authorName: "Vihanga Sathsara",
      authorUrl: "https://the-sideline.pages.dev/about/",
      logoUrl: "https://the-sideline.pages.dev/og.png",
      logoWidth: 1200,
      logoHeight: 630,
    });
    const encoded = JSON.stringify(graph);
    assert.match(encoded, /"@type":"Organization"/);
    assert.match(encoded, /"@type":"WebSite"/);
    assert.match(encoded, /"name":"Vihanga Sathsara"/);
  });

  it("describes an essay as an article with its author, date, and image", () => {
    const graph = articleGraph({
      canonical: "https://the-sideline.pages.dev/posts/eight-wickets-at-galle/",
      headline: "Eight wickets at Galle",
      description: "The last Test.",
      published: "2023-04-17",
      authorName: "Vihanga Sathsara",
      authorUrl: "https://the-sideline.pages.dev/about/",
      publisherName: "The Sideline",
      publisherUrl: "https://the-sideline.pages.dev/",
      publisherLogo: "https://the-sideline.pages.dev/og.png",
      imageUrl: "https://the-sideline.pages.dev/_astro/galle.jpg",
      imageWidth: 1920,
      imageHeight: 1056,
      imageAlt: "Galle International Stadium.",
      section: "Moments",
      keywords: ["players", "sri-lanka"],
      lang: "en",
      crumbs: [
        { name: "Home", item: "https://the-sideline.pages.dev/" },
        { name: "Posts", item: "https://the-sideline.pages.dev/posts/" },
        {
          name: "Eight wickets at Galle",
          item: "https://the-sideline.pages.dev/posts/eight-wickets-at-galle/",
        },
      ],
    });
    const encoded = JSON.stringify(graph);
    assert.match(encoded, /"@type":"Article"/);
    assert.match(encoded, /"datePublished":"2023-04-17T12:00:00\+05:30"/);
    assert.match(encoded, /"articleSection":"Moments"/);
    assert.match(encoded, /"@type":"BreadcrumbList"/);
    assert.equal(encoded.includes("NewsArticle"), false);
  });
});

import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { isPreviewDeploy, optionalToken } from "./env.ts";

const keys = ["GOOGLE_SITE_VERIFICATION", "CF_PAGES", "CF_PAGES_BRANCH"] as const;

afterEach(() => {
  for (const key of keys) delete process.env[key];
});

describe("optional build tokens", () => {
  it("stays unset until a real token is provided", () => {
    assert.equal(optionalToken("GOOGLE_SITE_VERIFICATION"), undefined);
  });

  it("accepts a token and rejects markup", () => {
    process.env.GOOGLE_SITE_VERIFICATION = "abcDEF123_ok";
    assert.equal(optionalToken("GOOGLE_SITE_VERIFICATION"), "abcDEF123_ok");
    process.env.GOOGLE_SITE_VERIFICATION = "abc<script>";
    assert.equal(optionalToken("GOOGLE_SITE_VERIFICATION"), undefined);
  });

  it("marks Cloudflare preview branches as noindex and leaves production alone", () => {
    assert.equal(isPreviewDeploy(), false);
    process.env.CF_PAGES = "1";
    process.env.CF_PAGES_BRANCH = "main";
    assert.equal(isPreviewDeploy(), false);
    process.env.CF_PAGES_BRANCH = "cursor/editorial-magazine-c748";
    assert.equal(isPreviewDeploy(), true);
  });
});

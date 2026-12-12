import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { fileURLToPath } from "node:url";

const site = resolveSite();
const rawBase = process.env.BASE ?? "/";
const base = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;

function resolveSite() {
  const configured = cleanOrigin(process.env.SITE);
  if (configured) return configured;

  if (process.env.CF_PAGES === "1") {
    if (process.env.CF_PAGES_BRANCH === "main") {
      console.warn(
        "\nSITE is not set. Using https://the-sideline.pages.dev for the Cloudflare Pages production branch.\n",
      );
      return "https://the-sideline.pages.dev";
    }
    const preview = cleanOrigin(process.env.CF_PAGES_URL);
    if (preview) {
      console.warn(`\nSITE is not set. Using ${preview} for this Cloudflare Pages preview.\n`);
      return preview;
    }
  }

  console.warn(
    "\nSITE is not set. Canonical URLs will use https://thesideline.example.\nSet SITE to the public origin before a production deploy.\n",
  );
  return "https://thesideline.example";
}

function cleanOrigin(value) {
  const trimmed = value?.trim().replace(/\/+$/, "");
  return trimmed ? trimmed : undefined;
}

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  output: "static",
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes("/404"),
    }),
  ],
  vite: {
    define: {
      __INCLUDE_DRAFTS__: JSON.stringify(process.env.INCLUDE_DRAFTS === "true"),
    },
    resolve: {
      alias: {
        "@components": fileURLToPath(new URL("./src/components", import.meta.url)),
        "@lib": fileURLToPath(new URL("./src/lib", import.meta.url)),
      },
    },
  },
});

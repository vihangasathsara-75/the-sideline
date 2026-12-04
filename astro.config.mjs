import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { fileURLToPath } from "node:url";

const site = process.env.SITE ?? "https://thesideline.example";
const rawBase = process.env.BASE ?? "/";
const base = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;

if (!process.env.SITE) {
  console.warn(
    "\nSITE is not set. Canonical URLs will use https://thesideline.example.\nSet SITE to the public origin before a production deploy.\n",
  );
}

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  output: "static",
  integrations: [mdx(), sitemap()],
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

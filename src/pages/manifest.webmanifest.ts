import type { APIRoute } from "astro";
import { site } from "../config";

export const GET: APIRoute = () => {
  const body = {
    name: site.name,
    short_name: site.name,
    description: site.tagline,
    start_url: import.meta.env.BASE_URL,
    display: "browser",
    background_color: "#10110e",
    theme_color: "#10110e",
    lang: site.lang,
  };

  return new Response(JSON.stringify(body), {
    headers: { "Content-Type": "application/manifest+json; charset=utf-8" },
  });
};

# The Sideline

the game. the numbers. the stories.

A static cricket blog by [Vihanga Sathsara](https://github.com/vihangasathsara-75), an AI and Data Science student in Sri Lanka. The essays are about stats, players, and incidents. Every published figure has a source. Drafts stay in the repository and are left out of the site.

This is a written notebook. It is not a video page.

## Stack

[Astro](https://astro.build) 7, MDX, and TypeScript. `npm run build` writes a folder of HTML, CSS, and the two fonts to `dist/`. There is no server. Host that folder on Netlify, Cloudflare Pages, or GitHub Pages.

Barlow Condensed is used for headings and figures. DM Sans is the body text. The page background is ink `#10110e`, the text is cream `#f3eee4`, and the accent is amber `#e2a23a`. Charts use cream for the first series and teal `#3ee0c2` for the second. Wicket red `#ff5a5a` is only for a "do not claim" warning.

## Develop

Node 22 or newer.

```bash
npm install
npm run dev
```

The dev server is http://localhost:4321.

```bash
npm test          # schema, chart, and content checks
npm run check     # astro check
npm run build     # tests, types, static build, then a check of dist/
npm run preview   # serve dist/
```

`npm run build` warns if `SITE` is unset. Canonical URLs, the sitemap, and the RSS feed then use `https://thesideline.example`. Set `SITE` before a production build. See `.env.example`.

## Write a post

1. Copy [`content/POST_TEMPLATE.mdx`](content/POST_TEMPLATE.mdx) to `content/posts/your-slug/index.mdx`.
2. Use the same slug in the folder name and in the front matter. The URL is `/posts/your-slug/`.
3. Leave `draft: true` until the sources are filled in.
4. Preview drafts locally. Do not set this on the host:

```bash
INCLUDE_DRAFTS=true npm run dev
```

The six starter essays under `content/posts/` are drafts. They are the worked examples: Muttiah Muralitharan's career tables, the 624-run stand, Kumar Sangakkara's 2014, Lasith Malinga, Jacques Kallis, and Rangana Herath. Two essays are published. "Welcome to The Sideline" states no cricket statistic. "Eight wickets at Galle" is the Galle Test of July 2010, dated 17 April 2023, and its figures are sourced.

Figures in the drafts are copied from the source notes that came with the scripts. Nothing was rounded or updated past those notes. Where a table was missing, the essay has a visible "To check before publishing" note instead of a guess.

### Front matter

| Field | Required | What it does |
| --- | --- | --- |
| `title` | yes | Sentence case. The document title adds "· The Sideline". |
| `date` | yes | `YYYY-MM-DD`, quoted. Shown in Asia/Colombo, without shifting the day. |
| `summary` | yes | Deck, card text, and meta description. |
| `tags` | yes | Lowercase kebab-case. The sections are `stats`, `players`, `incidents`, `sri-lanka`. |
| `slug` | yes | The public URL. Must match the folder name. |
| `author` | no | Defaults to Vihanga Sathsara. |
| `draft` | no | Defaults to `false`. `true` keeps the essay out of the build, the RSS feed, and the sitemap. |
| `featured` | no | The latest featured essay is the lead on the home page. |
| `category` | no | One of `players`, `moments`, `history`, `numbers`, `sri-lanka`. A category page is built only when a published essay uses it. |
| `series` | no | `beyond-the-scorecard` for a story behind a figure, a record, or a performance. |
| `image` | no | A picture in the post folder, used on the card and as the social preview. Not a Getty embed. |
| `imageAlt` | with `image` | What the picture shows. Required when `image` is set. |
| `imageCaption` | no | Set only when the layout should print the picture above the essay. Leave it off when the essay already includes the picture. |
| `sources` | when published | At least one `{ title, url?, note? }`. The layout prints the list. |

### The sources rule

A post with `draft: false` and an empty `sources` list fails the build:

```text
sources: A published post must list at least one source. Add a sources entry, or set draft: true.
```

The check is the collection schema in `src/lib/post-schema.ts`. `getPublishedPosts()` checks again while the pages are generated. `npm test` covers both the failure and the draft exception, and it checks that the six drafts still contain the sourced figures.

### Charts, images, and callouts

Import these in the MDX file:

| Component | Use |
| --- | --- |
| `KeyNumbers` | A row of figures. Pass `value` as a string, so `57.40` is not stored as `57.4`. |
| `BarChart` | Horizontal bars from an inline `data` array or a CSV imported with `?raw`. The first CSV column must be `label`. Rows are not sorted. `accent` names the subject and is not applied to the longest bar. A chart with no `source` throws. |
| `Figure` | A static SVG or PNG that lives in the post folder. The alt text has to carry the numbers. |
| `Caveat` | A real figure that is dated, partial, or easy to over-read. |
| `Warning` | A nearby claim that must not be made. |
| `Todo` | A check that is still open. Fine in a draft. Resolve it before you publish. |

`content/posts/eight-hundred-and-the-other-record/opponents.csv` is the CSV example. `content/posts/six-hundred-and-twenty-four/partnership.svg` is the static-image example. The template has the import lines.

## Pages

| URL | Page |
| --- | --- |
| `/` | Wordmark, tagline, featured essay, then any other published essays, then categories that have one |
| `/posts/` | The index |
| `/posts/your-slug/` | One essay, with reading time and sources |
| `/categories/moments/` | One category. Built only when a published essay uses it |
| `/series/beyond-the-scorecard/` | The series. Built only when a published essay is in it |
| `/tags/` | Tags that have a published essay |
| `/tags/stats/` | One tag |
| `/about/` | About |
| `/rss.xml` | RSS |
| `/sitemap-index.xml` | Sitemap |
| `/robots.txt` | Points at the sitemap |

Reading time is about 200 words a minute, counted from the Markdown after imports and tags are stripped. The minimum shown is one minute.

## Deploy

Do not set `INCLUDE_DRAFTS` in the host's environment. The build command is `npm run build`. The publish directory is `dist`. Set `SITE` to the public origin, including `https://`, with no path and no trailing slash. The live site is `https://the-sideline.pages.dev`.

`GOOGLE_SITE_VERIFICATION` is the content value of a Google Search Console meta tag. Leave it unset until you verify the property, then submit `https://the-sideline.pages.dev/sitemap-index.xml`.

`CF_WEB_ANALYTICS_TOKEN` adds the Cloudflare Web Analytics beacon. Leave it unset and the build includes no snippet. The other way to turn analytics on is the Cloudflare dashboard toggle for the Pages project. Use one of those, not both. Preview branches are marked `noindex`.

Footer social links are `src/social.ts`. The list is empty until real profile URLs are added, and an empty list is not rendered.

This repository does not deploy itself. There is no workflow that pushes the site anywhere.

### Netlify

- Build command: `npm run build`
- Publish directory: `dist`
- Environment variable: `SITE` = `https://your-site.netlify.app` (or the custom domain)
- `BASE` stays `/`
- Node 22

`public/_headers` is copied into `dist` and sets a few response headers.

### Cloudflare Pages

- Framework preset: none. Do not turn on an Astro SSR adapter. This project is a static folder.
- Build command: `npm run build`
- Output directory: `dist`
- Same `SITE` variable. `BASE` stays `/`.
- Node 22

### GitHub Pages

For a project site at `https://vihangasathsara-75.github.io/the-sideline/`:

```bash
SITE=https://vihangasathsara-75.github.io BASE=/the-sideline/ npm run build
```

Publish the contents of `dist/`. A user site at `https://vihangasathsara-75.github.io/` uses `BASE=/` instead. Build with the real `SITE` and `BASE` before uploading, because those values are written into the canonical links, the sitemap, and the RSS feed.

## Layout

```text
content/POST_TEMPLATE.mdx     copy this to start an essay
content/posts/<slug>/         index.mdx, plus any csv or image
src/content.config.ts         the posts collection and its schema
src/lib/post-schema.ts        the sources rule
src/components/               charts, callouts, header, sources
src/pages/                    routes, RSS, sitemap helpers, robots
public/                       favicon, social image, host headers
```

## Fonts

Barlow Condensed and DM Sans are loaded from `@fontsource` under the SIL Open Font Licence. The essays and the site code are Vihanga Sathsara's.

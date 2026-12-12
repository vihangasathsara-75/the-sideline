import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const dist = new URL("../dist/", import.meta.url);
const root = dist.pathname;

const failures = [];

function read(relativePath) {
  const file = join(root, relativePath);
  if (!existsSync(file)) {
    failures.push(`missing ${relativePath}`);
    return "";
  }
  return readFileSync(file, "utf8");
}

function mustInclude(relativePath, phrases) {
  const html = read(relativePath);
  for (const phrase of phrases) {
    if (!html.includes(phrase)) failures.push(`${relativePath} is missing ${JSON.stringify(phrase)}`);
  }
  return html;
}

function mustExclude(relativePath, phrases) {
  const html = read(relativePath);
  for (const phrase of phrases) {
    if (html.includes(phrase)) failures.push(`${relativePath} unexpectedly contains ${JSON.stringify(phrase)}`);
  }
}

const draftSlugs = [
  "eight-hundred-and-the-other-record",
  "six-hundred-and-twenty-four",
  "the-year-sangakkara-outscored-everyone",
  "two-world-cup-hat-tricks",
  "the-mountain-only-kallis-climbed",
  "the-left-armer-people-walked-past",
];

const draftTitles = [
  "Eight hundred, and then the other record",
  "Six hundred and twenty-four, and they were still not out",
  "The year Sangakkara outscored everyone",
  "The only man with two World Cup hat-tricks",
  "The mountain only Kallis climbed",
  "The left-armer people walked past",
];

mustInclude("index.html", [
  "The Sideline",
  "the game. the numbers. the stories.",
  "Welcome to The Sideline",
  "Eight wickets at Galle",
  "Vihanga Sathsara",
  "Moments",
  "The publication",
  "Menu",
  'rel="canonical"',
  'property="og:title"',
  'property="og:image"',
  "Skip to content",
  "lang=\"en\"",
  '"@type":"WebSite"',
  '"@type":"Organization"',
]);

mustExclude("index.html", draftTitles);
mustExclude("index.html", ["/categories/history/", "/categories/numbers/"]);
if (process.env.SITE || process.env.CF_PAGES === "1") {
  mustExclude("index.html", ["thesideline.example"]);
}

mustInclude("posts/welcome-to-the-sideline/index.html", [
  "Welcome to The Sideline",
  "Sources",
  "Editorial note",
  "min read",
  "no cricket statistic",
  "og.png",
]);

const galle = mustInclude("posts/eight-wickets-at-galle/index.html", [
  "Eight wickets at Galle",
  "Beyond the Scorecard",
  "Moments",
  "Sources",
  "Galle International Stadium from the fort wall",
  '"@type":"Article"',
  '"@type":"BreadcrumbList"',
  "min read",
]);
mustExclude("posts/eight-wickets-at-galle/index.html", draftTitles);
const galleImage = metaContent(galle, "property", "og:image");
if (!galleImage.includes("galle-stadium") || !galleImage.endsWith(".jpg")) {
  failures.push(`Galle og:image should be the stadium JPEG, got ${galleImage}`);
}
if (galleImage.includes("gettyimages")) failures.push("Galle og:image points at Getty");
if (!galle.includes('property="og:image:alt" content="Galle International Stadium')) {
  failures.push("Galle og:image alt is not the stadium description");
}

mustInclude("about/index.html", ["Vihanga Sathsara", "AI and Data Science", "Sri Lanka"]);
mustInclude("posts/index.html", ["Published essays"]);
mustInclude("categories/moments/index.html", ["Eight wickets at Galle", "Moments"]);
mustExclude("categories/moments/index.html", draftTitles);
mustInclude("categories/players/index.html", [
  "The captain who made them stand up",
  "The stroke he would not play",
  "Eight for nineteen",
  "Players",
]);
mustExclude("categories/players/index.html", draftTitles);
mustInclude("series/beyond-the-scorecard/index.html", ["Beyond the Scorecard", "Eight wickets at Galle"]);
mustExclude("series/beyond-the-scorecard/index.html", draftTitles);
mustInclude("tags/index.html", ["Notebook"]);
mustInclude("tags/notebook/index.html", ["Welcome to The Sideline"]);
mustInclude("rss.xml", ["Welcome to The Sideline", "Vihanga Sathsara", "Moments"]);
mustExclude("rss.xml", draftTitles);

for (const empty of ["history", "numbers", "sri-lanka"]) {
  const page = join(root, "categories", empty, "index.html");
  if (existsSync(page)) failures.push(`empty category was built: categories/${empty}/`);
}

const home = read("index.html");
const preview =
  process.env.CF_PAGES === "1" && Boolean(process.env.CF_PAGES_BRANCH) && process.env.CF_PAGES_BRANCH !== "main";
if (!preview && home.includes('name="robots" content="noindex"')) {
  failures.push("home is marked noindex");
}
const analytics = process.env.CF_WEB_ANALYTICS_TOKEN?.trim() ?? "";
const google = process.env.GOOGLE_SITE_VERIFICATION?.trim() ?? "";
const token = /^[A-Za-z0-9_.:-]{8,200}$/;
if (token.test(analytics)) {
  if (!home.includes(analytics)) failures.push("home is missing the analytics token");
} else if (home.includes("cloudflareinsights.com")) {
  failures.push("home includes an analytics beacon without a valid token");
}
if (token.test(google)) {
  if (!home.includes(google)) failures.push("home is missing the Search Console token");
} else if (home.includes("google-site-verification")) {
  failures.push("home includes a Search Console tag without a valid token");
}
if (read("404.html").includes('name="robots" content="noindex"') === false) {
  failures.push("404 is missing noindex");
}

const sitemap = read("sitemap-index.xml") + read("sitemap-0.xml");
if (!sitemap.includes("/posts/welcome-to-the-sideline/")) {
  failures.push("sitemap is missing the welcome post");
}
if (!sitemap.includes("/posts/eight-wickets-at-galle/")) {
  failures.push("sitemap is missing the Galle essay");
}
if (!sitemap.includes("/posts/the-captain-who-made-them-stand-up/")) {
  failures.push("sitemap is missing the Ranatunga essay");
}
if (!sitemap.includes("/posts/the-stroke-he-would-not-play/")) {
  failures.push("sitemap is missing the Tendulkar essay");
}
if (!sitemap.includes("/categories/moments/")) failures.push("sitemap is missing Moments");
if (!sitemap.includes("/categories/players/")) failures.push("sitemap is missing Players");
if (!sitemap.includes("/series/beyond-the-scorecard/")) failures.push("sitemap is missing the series");
if (sitemap.includes("/404")) failures.push("sitemap includes the 404 page");
if (!sitemap.includes("/about/")) failures.push("sitemap is missing the about page");
for (const slug of draftSlugs) {
  if (sitemap.includes(slug)) failures.push(`sitemap includes draft ${slug}`);
  const page = join(root, "posts", slug, "index.html");
  if (existsSync(page)) failures.push(`draft page was built: posts/${slug}/`);
}

mustInclude("robots.txt", ["Sitemap:", "User-agent: *"]);
mustInclude("manifest.webmanifest", ["The Sideline", "#10110e"]);

const builtFiles = walk(root);
const markup = builtFiles
  .filter((file) => file.endsWith(".html") || file.endsWith(".xml") || file.endsWith(".txt"))
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");

if (/<video\b/i.test(markup)) failures.push("built pages contain a video");
for (const iframe of markup.match(/<iframe\b[^>]*>/gi) ?? []) {
  if (!/src="\/\/embed\.gettyimages\.com\/embed\//.test(iframe)) {
    failures.push("built pages contain an iframe that is not a Getty embed");
  }
}
if (/coming soon/i.test(markup)) failures.push('built pages contain "coming soon"');
if (/\breel\b/i.test(markup)) failures.push("built pages contain the word reel");

const css = builtFiles.filter((file) => file.endsWith(".css")).map((file) => readFileSync(file, "utf8")).join("\n");
for (const color of ["#10110e", "#e2a23a", "#f3eee4"]) {
  if (!css.toLowerCase().includes(color)) failures.push(`built CSS is missing ${color}`);
}
if (!/Barlow Condensed/.test(css) || !/DM Sans/.test(css)) {
  failures.push("built CSS is missing the brand fonts");
}

if (!existsSync(join(root, "og.png"))) failures.push("missing og.png");
if (!existsSync(join(root, "favicon.svg"))) failures.push("missing favicon.svg");

if (failures.length > 0) {
  console.error(failures.map((failure) => `- ${failure}`).join("\n"));
  process.exit(1);
}

console.log("dist checks passed");

function metaContent(html, attribute, key) {
  const pattern = new RegExp(`<meta ${attribute}="${key}" content="([^"]*)"`);
  return html.match(pattern)?.[1] ?? "";
}

function walk(directory) {
  const files = [];
  for (const entry of readdirSync(directory)) {
    const file = join(directory, entry);
    if (statSync(file).isDirectory()) files.push(...walk(file));
    else files.push(file);
  }
  return files;
}

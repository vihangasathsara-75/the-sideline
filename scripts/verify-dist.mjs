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
  "Vihanga Sathsara",
  'rel="canonical"',
  'property="og:title"',
  'property="og:image"',
  "Skip to content",
  "lang=\"en\"",
]);

mustExclude("index.html", draftTitles);

mustInclude("posts/welcome-to-the-sideline/index.html", [
  "Welcome to The Sideline",
  "Sources",
  "Editorial note",
  "min read",
  "no cricket statistic",
]);

mustInclude("about/index.html", ["Vihanga Sathsara", "AI and Data Science", "Sri Lanka"]);
mustInclude("posts/index.html", ["Published essays"]);
mustInclude("tags/index.html", ["Notebook"]);
mustInclude("tags/notebook/index.html", ["Welcome to The Sideline"]);
mustInclude("rss.xml", ["Welcome to The Sideline", "Vihanga Sathsara"]);
mustExclude("rss.xml", draftTitles);

const sitemap = read("sitemap-index.xml") + read("sitemap-0.xml");
if (!sitemap.includes("/posts/welcome-to-the-sideline/")) {
  failures.push("sitemap is missing the welcome post");
}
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

function walk(directory) {
  const files = [];
  for (const entry of readdirSync(directory)) {
    const file = join(directory, entry);
    if (statSync(file).isDirectory()) files.push(...walk(file));
    else files.push(file);
  }
  return files;
}

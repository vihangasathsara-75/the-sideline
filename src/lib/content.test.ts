import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, basename } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { parseChartCsv } from "./chart.ts";
import { postSchema } from "./post-schema.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));
const postsDir = join(root, "content", "posts");

function readPost(folder: string): { data: unknown; body: string } {
  const raw = readFileSync(join(postsDir, folder, "index.mdx"), "utf8");
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(match, `${folder} is missing front matter`);
  return { data: parse(match[1] ?? ""), body: raw.slice(match[0].length) };
}

function folders(): string[] {
  return readdirSync(postsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

const required: Record<string, string[]> = {
  "eight-hundred-and-the-other-record": [
    "800",
    "708",
    "704",
    "619",
    "133",
    "6.02",
    "6.015",
    "651",
    "522",
    "181",
    "67",
    "22",
    "37",
    "10",
    "35",
    "8",
    "32",
    "3",
    "493",
    "73",
    "19.56",
    "6.75",
    "6.753",
    "307",
    "60",
    "27.79",
    "5.12",
    "5.117",
    "50.8",
    "61.8",
    "534",
    "350",
    "23.08",
    "35.2",
    "502",
    "22 July 2010",
    "40.4%",
    "795",
    "1,968",
    "40.3%",
    "1,986",
    "38.7",
    "54 won, 42 lost, 37 drawn",
    "England 112 in 16",
    "India 105 in 22",
    "South Africa 104 in 15",
    "Bangladesh 89 in 11",
    "Zimbabwe 87 in 14",
    "New Zealand 82 in 14",
    "West Indies 82 in 12",
    "Pakistan 80 in 16",
    "Australia 59 in 13",
    "9/51",
    "16/220",
    "22.72",
    "55.0",
    "25.41",
    "57.4",
    "26.45",
    "56.8",
    "29.65",
    "65.9",
    "4.88",
    "4.69",
    "3.74",
    "593",
    "444",
    "384",
    "485",
    "792",
    "645",
    "518",
    "4 December 2026",
    "<Caveat",
    "<Warning",
    "<Todo",
  ],
  "six-hundred-and-twenty-four": [
    "624",
    "287",
    "374",
    "576",
    "340",
    "756",
    "169",
    "434",
    "153",
    "27 to 31 July 2006",
    "then the highest",
    "unbroken",
    "player of the match",
    "Jayasuriya",
    "Mahanama",
    "<Caveat",
    "<Todo",
    "partnership.svg",
  ],
  "the-year-sangakkara-outscored-everyone": [
    "2,868",
    "1,493",
    "1,256",
    "119",
    "48 matches",
    "8 hundreds",
    "319",
    "4 and 5 February 2014",
    "2,833",
    "2005",
    "46 matches",
    "58 innings",
    "2,818",
    "2017",
    "12,400",
    "57.40",
    "38 hundreds",
    "52 fifties",
    "134 Tests",
    "Sixteen runs",
    "31 December 2013",
    "403",
    "284246",
    "P Sara",
    "<Caveat",
    "<Warning",
    "<Todo",
  ],
  "two-world-cup-hat-tricks": [
    "2007",
    "2011",
    "Shaun Pollock",
    "Andrew Hall",
    "Jacques Kallis",
    "Makhaya Ntini",
    "wicket to spare",
    "Tanmay Mishra",
    "Peter Ongondo",
    "Shem Ngoche",
    "6 September 2019",
    "Pallekele",
    "Munro",
    "Rutherford",
    "de Grandhomme",
    "Taylor",
    "three ODIs, two T20Is",
    "Rashid Khan",
    "Ireland",
    "Wasim Akram",
    "Shakib",
    "49",
    "<Caveat",
    "<Warning",
    "<Todo",
  ],
  "the-mountain-only-kallis-climbed": [
    "13,289",
    "55.37",
    "292",
    "32.65",
    "69.2",
    "Forty-five Test hundreds",
    "58 fifties",
    "166 Tests",
    "five five-wicket hauls",
    "13,206",
    "11,550",
    "17 hundreds",
    "10,000",
    "200 wickets",
    "Kallis 23",
    "Muralitharan 19",
    "Wasim Akram 17",
    "Shane Warne 17",
    "31 December 2013",
    "23 August 2020",
    "<Caveat",
    "<Warning",
    "<Todo",
  ],
  "the-left-armer-people-walked-past": [
    "433",
    "93 Tests",
    "414",
    "104 Tests",
    "170 innings",
    "181 innings",
    "102",
    "Galle",
    "362",
    "Vettori",
    "eighth",
    "400",
    "24 September 1999",
    "8 November 2018",
    "9 November 2018",
    "had ever taken",
    "<Caveat",
    "<Todo",
  ],
};

const categoryByFolder: Record<string, string | undefined> = {
  "eight-hundred-and-the-other-record": "numbers",
  "eight-for-nineteen": "players",
  "eight-wickets-at-galle": "moments",
  "six-hundred-and-twenty-four": "moments",
  "the-captain-who-made-them-stand-up": "players",
  "the-left-armer-people-walked-past": "players",
  "the-mountain-only-kallis-climbed": "players",
  "the-stroke-he-would-not-play": "players",
  "the-year-sangakkara-outscored-everyone": "numbers",
  "two-world-cup-hat-tricks": "moments",
  "welcome-to-the-sideline": undefined,
};

const seriesFolders = new Set([
  "eight-hundred-and-the-other-record",
  "eight-wickets-at-galle",
  "six-hundred-and-twenty-four",
  "the-left-armer-people-walked-past",
  "the-mountain-only-kallis-climbed",
  "the-year-sangakkara-outscored-everyone",
  "two-world-cup-hat-tricks",
]);

const galleAlt =
  "Galle International Stadium from the fort wall: a green oval, a low pavilion, the town behind it, and the sea off to the right.";

describe("starter posts", () => {
  it("has the welcome essay, the Galle essay, and the six drafts", () => {
    assert.deepEqual(folders(), [
      "eight-for-nineteen",
      "eight-hundred-and-the-other-record",
      "eight-wickets-at-galle",
      "six-hundred-and-twenty-four",
      "the-captain-who-made-them-stand-up",
      "the-left-armer-people-walked-past",
      "the-mountain-only-kallis-climbed",
      "the-stroke-he-would-not-play",
      "the-year-sangakkara-outscored-everyone",
      "two-world-cup-hat-tricks",
      "welcome-to-the-sideline",
    ]);
  });

  it("parses every post, hides the six drafts, and publishes the welcome and the Galle essay", () => {
    const published: string[] = [];
    for (const folder of folders()) {
      const { data } = readPost(folder);
      const parsed = postSchema.parse(data);
      assert.equal(parsed.slug, folder, `${folder} slug must match its folder`);
      assert.equal(basename(dirname(join(postsDir, folder, "index.mdx"))), folder);
      assert.equal(parsed.category, categoryByFolder[folder], `${folder} category`);
      assert.equal(
        parsed.series,
        seriesFolders.has(folder) ? "beyond-the-scorecard" : undefined,
        `${folder} series`,
      );
      if (parsed.draft) {
        assert.notEqual(folder, "welcome-to-the-sideline");
        assert.notEqual(folder, "eight-wickets-at-galle");
      } else {
        published.push(folder);
      }
    }
    assert.deepEqual(published, [
      "eight-for-nineteen",
      "eight-wickets-at-galle",
      "the-captain-who-made-them-stand-up",
      "the-stroke-he-would-not-play",
      "welcome-to-the-sideline",
    ]);
  });

  it("keeps the Galle essay published on the day it was written, with the verified figures", () => {
    const { data, body } = readPost("eight-wickets-at-galle");
    const parsed = postSchema.parse(data);
    assert.equal(parsed.draft, false);
    assert.equal(parsed.date, "2023-04-17");
    assert.equal(parsed.category, "moments");
    assert.equal(parsed.series, "beyond-the-scorecard");
    assert.equal(parsed.image, "./galle-stadium.jpg");
    assert.equal(parsed.imageAlt, galleAlt);
    assert.equal(parsed.imageCaption, undefined);
    assert.ok(parsed.sources.length >= 1);
    assert.ok(body.includes(galleAlt));
    for (const phrase of ["792", "800", "77", "708", "67", "22", "Pragyan Ojha"]) {
      assert.ok(body.includes(phrase), `Galle essay is missing ${JSON.stringify(phrase)}`);
    }
    assert.equal(body.includes("Darrell Hair"), false);
    assert.equal(body.includes("Vijay Sethupathi"), false);
  });

  it("keeps the welcome essay free of cricket figures and out of the series", () => {
    const { data, body } = readPost("welcome-to-the-sideline");
    const parsed = postSchema.parse(data);
    assert.equal(parsed.category, undefined);
    assert.equal(parsed.series, undefined);
    assert.equal(parsed.image, undefined);
    assert.doesNotMatch(body, /\d/);
    assert.match(body, /no cricket statistic/);
  });

  it("keeps every sourced figure and caveat in the drafts", () => {
    for (const [folder, phrases] of Object.entries(required)) {
      const { body, data } = readPost(folder);
      const parsed = postSchema.parse(data);
      const haystack = `${body}\n${JSON.stringify(parsed.sources)}`;
      for (const phrase of phrases) {
        assert.ok(haystack.includes(phrase), `${folder} is missing ${JSON.stringify(phrase)}`);
      }
    }
  });

  it("keeps the opponent CSV identical to the sourced rows, summing to 800", () => {
    const csv = readFileSync(
      join(postsDir, "eight-hundred-and-the-other-record", "opponents.csv"),
      "utf8",
    );
    const parsed = parseChartCsv(csv);
    const rows = parsed.rows.map((row) => [row.label, row.values?.[0]]);
    assert.deepEqual(rows, [
      ["England", 112],
      ["India", 105],
      ["South Africa", 104],
      ["Bangladesh", 89],
      ["Zimbabwe", 87],
      ["New Zealand", 82],
      ["West Indies", 82],
      ["Pakistan", 80],
      ["Australia", 59],
    ]);
    const total = rows.reduce((sum, row) => sum + Number(row[1]), 0);
    assert.equal(total, 800);
  });
});

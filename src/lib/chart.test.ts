import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildChartModel, formatStat, parseChartCsv } from "./chart.ts";

describe("formatStat", () => {
  it("keeps the digits it was given and groups thousands", () => {
    assert.equal(formatStat(800), "800");
    assert.equal(formatStat(13289), "13,289");
    assert.equal(formatStat(6.02), "6.02");
    assert.equal(formatStat(19.56), "19.56");
    assert.equal(formatStat(2868), "2,868");
  });
});

describe("charts", () => {
  it("keeps source order and accents the named row, not the longest bar", () => {
    const model = buildChartModel({
      title: "Tests played",
      source: "A source line.",
      accent: "Rangana Herath",
      data: [
        { label: "Rangana Herath", value: 93 },
        { label: "Wasim Akram", value: 104 },
      ],
    });
    assert.deepEqual(
      model.rows.map((row) => row.label),
      ["Rangana Herath", "Wasim Akram"],
    );
    assert.equal(model.rows[0]?.accent, true);
    assert.equal(model.rows[1]?.accent, false);
    assert.equal(model.rows[1]?.cells[0]?.width, 100);
    assert.ok((model.rows[0]?.cells[0]?.width ?? 0) < 100);
  });

  it("scales every series against the same maximum", () => {
    const model = buildChartModel({
      title: "Hauls",
      source: "A source line.",
      series: ["Five-wicket hauls", "Ten-wicket matches"],
      data: [{ label: "Muttiah Muralitharan", values: [67, 22] }],
    });
    assert.equal(model.rows[0]?.cells[0]?.width, 100);
    assert.ok(Math.abs((model.rows[0]?.cells[1]?.width ?? 0) - (22 / 67) * 100) < 0.0001);
  });

  it("draws equal values as equal bars", () => {
    const model = buildChartModel({
      title: "Awards",
      source: "A source line.",
      data: [
        { label: "Wasim Akram", value: 17 },
        { label: "Shane Warne", value: 17 },
      ],
    });
    assert.equal(model.rows[0]?.cells[0]?.width, 100);
    assert.equal(model.rows[1]?.cells[0]?.width, 100);
  });

  it("reads a CSV without sorting it", () => {
    const csv = "label,wickets\nEngland,112\nAustralia,59\n";
    const model = buildChartModel({
      title: "By opponent",
      source: "A source line.",
      csv,
    });
    assert.deepEqual(
      model.rows.map((row) => [row.label, row.cells[0]?.value]),
      [
        ["England", 112],
        ["Australia", 59],
      ],
    );
    assert.equal(model.series[0], "wickets");
  });

  it("rejects a chart with no source, a negative value, or an unknown accent", () => {
    assert.throws(() => buildChartModel({ title: "T", source: "  ", data: [{ label: "A", value: 1 }] }));
    assert.throws(() =>
      buildChartModel({ title: "T", source: "S", data: [{ label: "A", value: -1 }] }),
    );
    assert.throws(() =>
      buildChartModel({
        title: "T",
        source: "S",
        accent: "Missing",
        data: [{ label: "A", value: 1 }],
      }),
    );
  });
});

describe("parseChartCsv", () => {
  it("requires a label column and plain numbers", () => {
    assert.throws(() => parseChartCsv("name,wickets\nEngland,112\n"));
    assert.throws(() => parseChartCsv("label,wickets\nEngland,about 112\n"));
  });
});

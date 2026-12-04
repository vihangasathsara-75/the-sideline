export interface ChartDatum {
  label: string;
  value?: number;
  values?: number[];
  display?: string;
  displays?: string[];
}

export interface ChartInput {
  title: string;
  source: string;
  /** Series names. Ignored when `csv` is set; the CSV header is used instead. */
  series?: string[];
  /** Label of the row to mark. Matched exactly. Not implied by the largest value. */
  accent?: string;
  data?: ChartDatum[];
  csv?: string;
}

export interface ChartCell {
  series: string;
  value: number;
  display: string;
  /** Share of the chart maximum, from 0 to 100. */
  width: number;
}

export interface ChartRow {
  label: string;
  accent: boolean;
  cells: ChartCell[];
}

export interface ChartModel {
  title: string;
  source: string;
  series: string[];
  rows: ChartRow[];
  max: number;
}

export function formatStat(value: number): string {
  if (!Number.isFinite(value)) {
    throw new Error(`Cannot format a non-finite number: ${value}`);
  }
  const negative = value < 0;
  const raw = String(Math.abs(value));
  const [whole, fraction] = raw.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const body = fraction !== undefined ? `${grouped}.${fraction}` : grouped;
  return negative ? `-${body}` : body;
}

export function parseChartCsv(csv: string): { series: string[]; rows: ChartDatum[] } {
  const lines = csv
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));

  if (lines.length < 2) {
    throw new Error("A chart CSV needs a header and at least one row.");
  }

  const headers = splitCsvLine(lines[0]);
  if (headers[0]?.toLowerCase() !== "label") {
    throw new Error("The first CSV column must be named label.");
  }

  const series = headers.slice(1);
  if (series.length === 0 || series.some((name) => name.length === 0)) {
    throw new Error("A chart CSV needs at least one value column with a header.");
  }

  const rows = lines.slice(1).map((line, index) => {
    const cells = splitCsvLine(line);
    const label = cells[0] ?? "";
    if (!label) {
      throw new Error(`CSV row ${index + 2} is missing a label.`);
    }
    const values = series.map((name, seriesIndex) => {
      const raw = cells[seriesIndex + 1];
      if (raw === undefined || raw.trim() === "") {
        throw new Error(`CSV row "${label}" is missing a value for ${name}.`);
      }
      if (!/^-?\d+(\.\d+)?$/.test(raw.trim())) {
        throw new Error(`CSV value "${raw}" for ${label} / ${name} is not a plain number.`);
      }
      return Number(raw.trim());
    });
    return { label, values };
  });

  return { series, rows };
}

export function buildChartModel(input: ChartInput): ChartModel {
  const title = input.title?.trim();
  const source = input.source?.trim();
  if (!title) throw new Error("A chart needs a title.");
  if (!source) throw new Error(`Chart "${title || "untitled"}" needs a source line.`);
  if (input.csv && input.data) {
    throw new Error(`Chart "${title}" must use either csv or data, not both.`);
  }

  let series: string[];
  let data: ChartDatum[];
  if (input.csv !== undefined) {
    const parsed = parseChartCsv(input.csv);
    series = parsed.series;
    data = parsed.rows;
  } else if (input.data && input.data.length > 0) {
    data = input.data;
    series = input.series ?? [];
  } else {
    throw new Error(`Chart "${title}" has no rows.`);
  }

  const rows: ChartRow[] = data.map((datum) => {
    const label = datum.label?.trim();
    if (!label) throw new Error(`Chart "${title}" has a row without a label.`);

    const numbers =
      datum.values !== undefined ? datum.values : datum.value !== undefined ? [datum.value] : undefined;
    if (!numbers || numbers.length === 0) {
      throw new Error(`Chart "${title}" is missing a value for ${label}.`);
    }
    if (series.length === 0) {
      series = numbers.length === 1 ? [""] : numbers.map((_, index) => `Series ${index + 1}`);
    }
    if (numbers.length !== series.length) {
      throw new Error(
        `Chart "${title}" row "${label}" has ${numbers.length} values, expected ${series.length}.`,
      );
    }

    const displays =
      datum.displays ??
      (datum.display !== undefined ? [datum.display] : numbers.map((value) => formatStat(value)));
    if (displays.length !== numbers.length) {
      throw new Error(`Chart "${title}" row "${label}" has a display label that does not match its values.`);
    }

    return {
      label,
      accent: false,
      cells: numbers.map((value, index) => {
        if (!Number.isFinite(value) || value < 0) {
          throw new Error(`Chart "${title}" has an invalid value for ${label}: ${value}`);
        }
        return {
          series: series[index] ?? "",
          value,
          display: displays[index] ?? formatStat(value),
          width: 0,
        };
      }),
    };
  });

  if (new Set(rows.map((row) => row.label)).size !== rows.length) {
    throw new Error(`Chart "${title}" has duplicate labels.`);
  }

  const max = Math.max(...rows.flatMap((row) => row.cells.map((cell) => cell.value)));
  if (!Number.isFinite(max) || max <= 0) {
    throw new Error(`Chart "${title}" needs a positive value.`);
  }

  for (const row of rows) {
    for (const cell of row.cells) {
      cell.width = (cell.value / max) * 100;
    }
  }

  if (input.accent) {
    const match = rows.find((row) => row.label === input.accent);
    if (!match) {
      throw new Error(`Chart "${title}" has no row labelled "${input.accent}" to accent.`);
    }
    match.accent = true;
  }

  return { title, source, series, rows, max };
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (quoted) {
      if (character === '"') {
        if (line[index + 1] === '"') {
          current += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        current += character;
      }
    } else if (character === '"') {
      quoted = true;
    } else if (character === ",") {
      cells.push(current.trim());
      current = "";
    } else {
      current += character;
    }
  }

  cells.push(current.trim());
  return cells;
}

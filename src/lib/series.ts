export const seriesSlugs = ["beyond-the-scorecard"] as const;

export type SeriesSlug = (typeof seriesSlugs)[number];

export const seriesList: readonly {
  slug: SeriesSlug;
  label: string;
  description: string;
}[] = [
  {
    slug: "beyond-the-scorecard",
    label: "Beyond the Scorecard",
    description: "Stories behind a figure, a record, or a performance.",
  },
];

export function seriesBySlug(slug: string) {
  return seriesList.find((series) => series.slug === slug);
}

export function seriesLabel(slug: string): string {
  return seriesBySlug(slug)?.label ?? slug;
}

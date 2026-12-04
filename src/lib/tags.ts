export const themes = [
  { slug: "stats", label: "Stats" },
  { slug: "players", label: "Players" },
  { slug: "incidents", label: "Incidents" },
  { slug: "sri-lanka", label: "Sri Lanka" },
] as const;

const labels: Record<string, string> = {
  stats: "Stats",
  players: "Players",
  incidents: "Incidents",
  "sri-lanka": "Sri Lanka",
  notebook: "Notebook",
};

export function tagLabel(slug: string): string {
  if (labels[slug]) return labels[slug];
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

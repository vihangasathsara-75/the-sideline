export const categorySlugs = ["players", "moments", "history", "numbers", "sri-lanka"] as const;

export type CategorySlug = (typeof categorySlugs)[number];

export const categories: readonly {
  slug: CategorySlug;
  label: string;
  description: string;
}[] = [
  {
    slug: "players",
    label: "Players",
    description: "Careers, and the players the numbers belong to.",
  },
  {
    slug: "moments",
    label: "Moments",
    description: "A match, a spell, or an afternoon that stayed.",
  },
  {
    slug: "history",
    label: "History",
    description: "Cricket as it was, told from the record.",
  },
  {
    slug: "numbers",
    label: "Numbers",
    description: "Records and comparisons, with the caveat beside the figure.",
  },
  {
    slug: "sri-lanka",
    label: "Sri Lanka",
    description: "Sri Lankan cricket, written from home.",
  },
];

export function categoryBySlug(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function categoryLabel(slug: string): string {
  return categoryBySlug(slug)?.label ?? slug;
}

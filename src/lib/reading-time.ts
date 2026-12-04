const WORDS_PER_MINUTE = 200;

export function countWords(markdown: string): number {
  const stripped = markdown
    .replace(/^\s*import\s.+$/gm, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\{[^}]*\}/g, " ")
    .replace(/&[#a-z0-9]+;/gi, " ");

  return stripped.split(/[^0-9A-Za-z]+/).filter((word) => word.length > 0).length;
}

export function readingTimeMinutes(markdown: string): number {
  return Math.max(1, Math.round(countWords(markdown) / WORDS_PER_MINUTE));
}

export function readingTimeLabel(minutes: number): string {
  return minutes === 1 ? "1 min read" : `${minutes} min read`;
}

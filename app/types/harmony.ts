export type ChordComplexity = "beginner" | "intermediate" | "advanced";

export type HarmonyStyle =
  | "follow-concept"
  | "pop"
  | "country"
  | "r-and-b"
  | "gospel"
  | "neo-soul"
  | "acoustic-ballad";

export const CHORD_COMPLEXITIES: ChordComplexity[] = [
  "beginner",
  "intermediate",
  "advanced",
];

export const HARMONY_STYLES: HarmonyStyle[] = [
  "follow-concept",
  "pop",
  "country",
  "r-and-b",
  "gospel",
  "neo-soul",
  "acoustic-ballad",
];

export function formatChordComplexity(complexity: ChordComplexity) {
  return complexity[0].toUpperCase() + complexity.slice(1);
}

export function formatHarmonyStyle(style: HarmonyStyle) {
  const labels: Record<HarmonyStyle, string> = {
    "follow-concept": "Follow Song Concept",
    pop: "Commercial Pop",
    country: "Country",
    "r-and-b": "R&B",
    gospel: "Gospel",
    "neo-soul": "Neo-Soul",
    "acoustic-ballad": "Acoustic Ballad",
  };

  return labels[style];
}

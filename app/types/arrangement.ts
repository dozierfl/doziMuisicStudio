export type ArrangementStyle =
  | "follow-concept"
  | "country"
  | "pop"
  | "rock"
  | "r-and-b"
  | "cinematic"
  | "acoustic";

export const ARRANGEMENT_STYLES: ArrangementStyle[] = [
  "follow-concept",
  "country",
  "pop",
  "rock",
  "r-and-b",
  "cinematic",
  "acoustic",
];

export const ARRANGEMENT_REFINEMENTS = [
  "Bigger Chorus",
  "Smaller Verse",
  "More Cinematic",
  "More Acoustic",
  "More Commercial",
  "Radio Edit",
  "Arena Rock",
  "Neo Soul",
  "Minimal",
  "Epic Finale",
] as const;

export function formatArrangementStyle(style: ArrangementStyle) {
  const labels: Record<ArrangementStyle, string> = {
    "follow-concept": "Follow Song Concept",
    country: "Country",
    pop: "Commercial Pop",
    rock: "Rock",
    "r-and-b": "R&B",
    cinematic: "Cinematic",
    acoustic: "Acoustic",
  };

  return labels[style];
}

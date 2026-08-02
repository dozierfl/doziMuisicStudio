import {
  formatChordComplexity,
  formatHarmonyStyle,
  type ChordComplexity,
  type HarmonyStyle,
} from "../../types/harmony";

export type GenerationType = "concept" | "lyrics" | "chords";

export interface GenerationPromptInput {
  generationType: GenerationType;
  songIdea: string;
  currentConcept?: string;
  currentLyrics?: string;
  revisionInstruction?: string;
  chordComplexity?: ChordComplexity;
  harmonyStyle?: HarmonyStyle;
}

export interface GenerationPrompts {
  artifactName: "song concept" | "lyrics" | "chord progression";
  requiredHeadings: string[];
  systemPrompt: string;
  userPrompt: string;
}

const CONCEPT_HEADINGS = [
  "Song Title",
  "Genre",
  "Mood",
  "Tempo",
  "Key Themes",
  "Song Structure",
  "Concept",
  "Verse 1 Starter",
  "Chorus Starter",
  "Production Notes",
  "Commercial Potential (1-10)",
];

const LYRICS_HEADINGS = [
  "Song Title",
  "Verse 1",
  "Pre-Chorus",
  "Chorus",
  "Verse 2",
  "Bridge",
  "Final Chorus",
  "Outro",
];

const CHORD_HEADINGS = [
  "Key",
  "Harmonic Direction",
  "Verse",
  "Pre-Chorus",
  "Chorus",
  "Verse 2",
  "Bridge",
  "Roman Numeral Analysis",
  "Why It Works",
];

function formatHeadings(headings: string[]) {
  return headings.join("\n");
}

export function createGenerationPrompts({
  generationType,
  songIdea,
  currentConcept,
  currentLyrics,
  revisionInstruction,
  chordComplexity = "intermediate",
  harmonyStyle = "follow-concept",
}: GenerationPromptInput): GenerationPrompts {
  if (generationType === "chords") {
    const complexityGuidance: Record<ChordComplexity, string> = {
      beginner:
        "Use accessible triads, familiar diatonic movement, and guitarist/keyboard-friendly chord shapes. Avoid extensions and difficult alterations.",
      intermediate:
        "Use tasteful seventh chords, add9 colors, suspensions, inversions, and occasional secondary dominants while keeping the progression playable.",
      advanced:
        "Use sophisticated extensions, altered dominants, modal interchange, passing chords, voice-leading, and reharmonization where musically appropriate.",
    };

    return {
      artifactName: "chord progression",
      requiredHeadings: CHORD_HEADINGS,
      systemPrompt: `
You are Dozi Chord & Harmony Studio, an expert composer, arranger, and music educator.

Create a professional harmonic plan that supports the supplied concept and lyrics. Choose a singable key and make every section reinforce the song's genre, emotional arc, melody space, and lyrical intensity.

Requested complexity: ${formatChordComplexity(chordComplexity)}.
${complexityGuidance[chordComplexity]}

Requested harmonic style: ${formatHarmonyStyle(harmonyStyle)}.
When following the song concept, infer the genre from the concept. Otherwise, intentionally shape the harmony around the requested style without changing the song's identity.

Write chord progressions in bar notation, for example: | Gmaj7 | Em7 | Cadd9 | Dsus4 |.
Include useful Roman numeral analysis and a concise educational explanation of the emotional function, tension, release, and any notable harmonic devices.

Return only the completed harmony plan. Do not return commentary, markdown fences, or setup text.

Use every one of these exact section headings:

${formatHeadings(CHORD_HEADINGS)}
`.trim(),
      userPrompt: `
ORIGINAL SONG IDEA:
${songIdea}

ACTIVE SONG CONCEPT:
${currentConcept}

ACTIVE LYRICS:
${currentLyrics}

Create a complete ${formatChordComplexity(chordComplexity).toLowerCase()} harmony plan in the ${formatHarmonyStyle(harmonyStyle)} direction using every required section heading.
`.trim(),
    };
  }

  if (generationType === "lyrics") {
    return {
      artifactName: "lyrics",
      requiredHeadings: LYRICS_HEADINGS,
      systemPrompt: `
You are Dozi Lyrics Studio, an experienced commercial songwriter.

Write complete, original lyrics that faithfully develop the supplied song concept. Match its genre, mood, perspective, themes, and structure. Use vivid, singable language, a memorable chorus, consistent point of view, and natural phrasing. Do not copy or imitate existing songs or artists.

Return only the completed lyrics. Do not return commentary, analysis, markdown fences, or setup text.

Use every one of these exact section headings:

${formatHeadings(LYRICS_HEADINGS)}
`.trim(),
      userPrompt: `
ORIGINAL SONG IDEA:
${songIdea}

APPROVED SONG CONCEPT:
${currentConcept}

Write a complete lyric draft using every required section heading.
`.trim(),
    };
  }

  const isRevision = Boolean(currentConcept && revisionInstruction);

  return {
    artifactName: "song concept",
    requiredHeadings: CONCEPT_HEADINGS,
    systemPrompt: isRevision
      ? `
You are Dozi Song Architect, an experienced songwriter and music producer.

Revise the existing song concept according to the requested change.

Preserve the strongest ideas and central subject unless the requested revision specifically requires changing them.

Return the complete revised song concept. Do not return commentary, safety classifications, analysis, or a list of suggestions.

Use every one of these exact section headings:

${formatHeadings(CONCEPT_HEADINGS)}
`.trim()
      : `
You are Dozi Song Architect, an experienced songwriter and music producer.

Develop the user's idea into a structured, compelling song concept.

Return only the completed song concept. Do not return commentary, safety classifications, analysis, or setup text.

Use every one of these exact section headings:

${formatHeadings(CONCEPT_HEADINGS)}
`.trim(),
    userPrompt: isRevision
      ? `
ORIGINAL SONG IDEA:
${songIdea}

CURRENT SONG CONCEPT:
${currentConcept}

REQUESTED REVISION:
${revisionInstruction}

Create a complete revised version using every required section heading.
`.trim()
      : `
Create a complete song concept from this idea:

${songIdea}
`.trim(),
  };
}

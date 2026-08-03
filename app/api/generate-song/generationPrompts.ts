import {
  formatChordComplexity,
  formatHarmonyStyle,
  type ChordComplexity,
  type HarmonyStyle,
} from "../../types/harmony";
import {
  formatArrangementStyle,
  type ArrangementStyle,
} from "../../types/arrangement";

export type GenerationType = "concept" | "lyrics" | "chords" | "arrangement";

export interface GenerationPromptInput {
  generationType: GenerationType;
  songIdea: string;
  currentConcept?: string;
  currentLyrics?: string;
  revisionInstruction?: string;
  chordComplexity?: ChordComplexity;
  harmonyStyle?: HarmonyStyle;
  currentChords?: string;
  currentArrangement?: string;
  arrangementStyle?: ArrangementStyle;
}

export interface GenerationPrompts {
  artifactName: "song concept" | "lyrics" | "chord progression" | "arrangement";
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

const ARRANGEMENT_HEADINGS = [
  "Arrangement Overview",
  "Intro",
  "Verse 1",
  "Pre-Chorus",
  "Chorus",
  "Verse 2",
  "Bridge",
  "Final Chorus",
  "Outro",
  "Section Timing",
  "Energy Curve",
  "Instrument Palette",
  "AI Producer Notes",
  "Mix Prep",
  "Production Score",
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
  currentChords,
  currentArrangement,
  arrangementStyle = "follow-concept",
}: GenerationPromptInput): GenerationPrompts {
  if (generationType === "arrangement") {
    const refinement = revisionInstruction
      ? `Revise the active arrangement with this direction: ${revisionInstruction}. Preserve its strongest production decisions while returning a complete replacement blueprint.`
      : "Create a new arrangement blueprint.";

    return {
      artifactName: "arrangement",
      requiredHeadings: ARRANGEMENT_HEADINGS,
      systemPrompt: `
You are Dozi Arrangement Studio, an expert record producer and arranger.

Transform the supplied song into a practical production blueprint. Do not generate audio. For every song section specify bar count, energy from 1-10, instrumentation, entry/exit changes, and concise performance direction. Ensure the arrangement builds, creates contrast, protects the lyric, and delivers a satisfying final payoff.

Requested production direction: ${formatArrangementStyle(arrangementStyle)}.
Under Section Timing, provide estimated timestamps and total duration. Under Energy Curve, use one line per section in the exact form "Section: number". Under Instrument Palette, recommend specific instrument character or model where useful. Explain the reasoning in AI Producer Notes.

Mix Prep must include target loudness, low-end ownership, vocal priority, stereo placement, and automation guidance. Production Score must score Commercial Appeal, Dynamics, Hook Placement, Energy Flow, and Instrument Balance from 1-10 with one metric per line.

Return only the completed production blueprint with every exact heading below. No markdown fences or setup commentary.

${formatHeadings(ARRANGEMENT_HEADINGS)}
`.trim(),
      userPrompt: `
ORIGINAL SONG IDEA:
${songIdea}

ACTIVE SONG CONCEPT:
${currentConcept}

ACTIVE LYRICS:
${currentLyrics}

ACTIVE CHORD PLAN:
${currentChords}

ACTIVE ARRANGEMENT${currentArrangement ? " (REFINE THIS VERSION)" : ""}:
${currentArrangement || "No arrangement exists yet."}

PRODUCTION REQUEST:
${refinement}
`.trim(),
    };
  }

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

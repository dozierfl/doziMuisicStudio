export type GenerationType = "concept" | "lyrics";

export interface GenerationPromptInput {
  generationType: GenerationType;
  songIdea: string;
  currentConcept?: string;
  revisionInstruction?: string;
}

export interface GenerationPrompts {
  artifactName: "song concept" | "lyrics";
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

function formatHeadings(headings: string[]) {
  return headings.join("\n");
}

export function createGenerationPrompts({
  generationType,
  songIdea,
  currentConcept,
  revisionInstruction,
}: GenerationPromptInput): GenerationPrompts {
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

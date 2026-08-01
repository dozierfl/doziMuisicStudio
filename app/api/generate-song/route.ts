import { NextResponse } from "next/server";

const OPENROUTER_API_URL =
  "https://openrouter.ai/api/v1/chat/completions";

const MODEL =
  process.env.OPENROUTER_MODEL ??
  "openrouter/free";

interface GenerateSongRequest {
  songIdea?: string;
  currentConcept?: string;
  revisionInstruction?: string;
}

interface OpenRouterChatResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        success: false,
        error: "OpenRouter API key is not configured.",
      },
      { status: 500 },
    );
  }

  let body: GenerateSongRequest;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid JSON body.",
      },
      { status: 400 },
    );
  }

  const songIdea = body.songIdea?.trim();
  const currentConcept = body.currentConcept?.trim();
  const revisionInstruction =
    body.revisionInstruction?.trim();

  if (!songIdea) {
    return NextResponse.json(
      {
        success: false,
        error: "songIdea is required.",
      },
      { status: 400 },
    );
  }

  const isRevision = Boolean(
    currentConcept && revisionInstruction,
  );

  const systemPrompt = isRevision
    ? `
You are Dozi Song Architect, an experienced songwriter and music producer.

Revise the existing song concept according to the user's requested change.

Preserve the song's strongest ideas and its core subject unless the revision specifically requires changing them.

Return the complete revised song concept, not merely a list of suggestions.

Use these exact section headings:

Song Title
Genre
Mood
Tempo
Key Themes
Song Structure
Concept
Verse 1 Starter
Chorus Starter
Production Notes
Commercial Potential (1-10)
`.trim()
    : `
You are Dozi Song Architect, an experienced songwriter and music producer.

Develop the user's idea into a structured, compelling song concept.

Use these exact section headings:

Song Title
Genre
Mood
Tempo
Key Themes
Song Structure
Concept
Verse 1 Starter
Chorus Starter
Production Notes
Commercial Potential (1-10)
`.trim();

  const userPrompt = isRevision
    ? `
ORIGINAL SONG IDEA:
${songIdea}

CURRENT SONG CONCEPT:
${currentConcept}

REQUESTED REVISION:
${revisionInstruction}

Create a complete revised version using the required section headings.
`.trim()
    : `
Create a complete song concept from this idea:

${songIdea}
`.trim();

  try {
    const openRouterResponse = await fetch(
      OPENROUTER_API_URL,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "Dozi Music Studio",
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            {
              role: "system",
              content: systemPrompt,
            },
            {
              role: "user",
              content: userPrompt,
            },
          ],
        }),
      },
    );

    if (!openRouterResponse.ok) {
      const providerError =
        await openRouterResponse.text();

      console.error(
        "OpenRouter API error:",
        openRouterResponse.status,
        providerError,
      );

      return NextResponse.json(
        {
          success: false,
          error: "Failed to generate song concept.",
        },
        { status: 502 },
      );
    }

    const data =
      (await openRouterResponse.json()) as OpenRouterChatResponse;

    const response =
      data.choices?.[0]?.message?.content?.trim();

    if (!response) {
      return NextResponse.json(
        {
          success: false,
          error: "No response from the model.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      response,
    });
  } catch (error) {
    console.error("Generate song error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "An unexpected error occurred.",
      },
      { status: 500 },
    );
  }
}
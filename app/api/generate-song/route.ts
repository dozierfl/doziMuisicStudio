import { NextResponse } from "next/server";

const OPENROUTER_API_URL =
  "https://openrouter.ai/api/v1/chat/completions";

const MODEL =
  process.env.OPENROUTER_MODEL ??
  "openrouter/free";

const REQUEST_TIMEOUT_MS = 25_000;
const MAX_ATTEMPTS = 2;

const REQUIRED_HEADINGS = [
  "Song Title",
  "Genre",
  "Mood",
  "Tempo",
  "Concept",
  "Production Notes",
];

interface GenerateSongRequest {
  songIdea?: string;
  currentConcept?: string;
  revisionInstruction?: string;
}

interface OpenRouterError {
  code?: number;
  message?: string;
  metadata?: {
    error_type?: string;
    provider_code?: string;
  };
}

interface OpenRouterChatResponse {
  id?: string;
  model?: string;
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: OpenRouterError;
}

interface ModelAttemptResult {
  success: boolean;
  response?: string;
  model?: string;
  error?: string;
  retryable?: boolean;
}

function delay(milliseconds: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function containsRequiredHeadings(response: string) {
  const normalizedResponse = response.toLowerCase();

  return REQUIRED_HEADINGS.every((heading) =>
    normalizedResponse.includes(heading.toLowerCase()),
  );
}

function isRetryableStatus(status: number) {
  return [408, 429, 502, 503, 504].includes(status);
}

function isRetryableProviderError(error?: OpenRouterError) {
  if (!error) {
    return false;
  }

  if (error.code && isRetryableStatus(error.code)) {
    return true;
  }

  const retryableErrorTypes = [
    "rate_limit_exceeded",
    "server",
    "timeout",
    "unmapped",
  ];

  return Boolean(
    error.metadata?.error_type &&
      retryableErrorTypes.includes(error.metadata.error_type),
  );
}

async function callOpenRouter({
  apiKey,
  systemPrompt,
  userPrompt,
  attempt,
}: {
  apiKey: string;
  systemPrompt: string;
  userPrompt: string;
  attempt: number;
}): Promise<ModelAttemptResult> {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    const openRouterResponse = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Dozi Music Studio",
      },
      signal: controller.signal,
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
        temperature: 0.8,
        max_tokens: 1400,
      }),
    });

    const responseText = await openRouterResponse.text();

    let data: OpenRouterChatResponse;

    try {
      data = JSON.parse(responseText) as OpenRouterChatResponse;
    } catch {
      console.error("OpenRouter returned non-JSON:", {
        attempt,
        status: openRouterResponse.status,
        responseText,
      });

      return {
        success: false,
        error: "OpenRouter returned an invalid response.",
        retryable: true,
      };
    }

    if (!openRouterResponse.ok) {
      console.error("OpenRouter HTTP error:", {
        attempt,
        status: openRouterResponse.status,
        error: data.error,
      });

      return {
        success: false,
        error:
          data.error?.message ??
          `OpenRouter request failed with status ${openRouterResponse.status}.`,
        retryable: isRetryableStatus(openRouterResponse.status),
      };
    }

    // OpenRouter can return HTTP 200 while including a provider error
    // in the JSON body.
    if (data.error) {
      console.error("OpenRouter embedded provider error:", {
        attempt,
        model: data.model,
        error: data.error,
      });

      return {
        success: false,
        model: data.model,
        error:
          data.error.message ??
          "The selected AI provider failed during generation.",
        retryable: isRetryableProviderError(data.error),
      };
    }

    const generatedResponse =
      data.choices?.[0]?.message?.content?.trim();

    if (!generatedResponse) {
      console.error("OpenRouter returned empty content:", {
        attempt,
        model: data.model,
      });

      return {
        success: false,
        model: data.model,
        error: "The selected model returned no song concept.",
        retryable: true,
      };
    }

    if (!containsRequiredHeadings(generatedResponse)) {
      console.error("OpenRouter returned malformed song content:", {
        attempt,
        model: data.model,
        preview: generatedResponse.slice(0, 300),
      });

      return {
        success: false,
        model: data.model,
        error:
          "The selected model did not return a complete Dozi song concept.",
        retryable: true,
      };
    }

    console.log("Dozi generation succeeded:", {
      attempt,
      model: data.model ?? MODEL,
    });

    return {
      success: true,
      response: generatedResponse,
      model: data.model ?? MODEL,
    };
  } catch (error) {
    const isTimeout =
      error instanceof Error && error.name === "AbortError";

    console.error(
      isTimeout
        ? "OpenRouter request timed out:"
        : "OpenRouter request failed:",
      {
        attempt,
        error,
      },
    );

    return {
      success: false,
      error: isTimeout
        ? "The selected free AI model took too long to respond."
        : "The AI provider could not be reached.",
      retryable: true,
    };
  } finally {
    clearTimeout(timeout);
  }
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

Revise the existing song concept according to the requested change.

Preserve the strongest ideas and central subject unless the requested revision specifically requires changing them.

Return the complete revised song concept. Do not return commentary, safety classifications, analysis, or a list of suggestions.

Use every one of these exact section headings:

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

Return only the completed song concept. Do not return commentary, safety classifications, analysis, or setup text.

Use every one of these exact section headings:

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

Create a complete revised version using every required section heading.
`.trim()
    : `
Create a complete song concept from this idea:

${songIdea}
`.trim();

  let finalError =
    "Dozi could not generate a complete song concept.";

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const result = await callOpenRouter({
      apiKey,
      systemPrompt,
      userPrompt,
      attempt,
    });

    if (result.success && result.response) {
      return NextResponse.json({
        success: true,
        response: result.response,
        model: result.model,
        attempts: attempt,
      });
    }

    finalError = result.error ?? finalError;

    if (!result.retryable || attempt === MAX_ATTEMPTS) {
      break;
    }

    console.log("Retrying OpenRouter request:", {
      nextAttempt: attempt + 1,
      previousError: finalError,
    });

    await delay(1_000);
  }

  return NextResponse.json(
    {
      success: false,
      error:
        finalError +
        " Please try again, or configure a more reliable model.",
    },
    { status: 502 },
  );
}
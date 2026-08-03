import { NextResponse } from "next/server";

import {
  createGenerationPrompts,
  type GenerationType,
} from "./generationPrompts";
import {
  CHORD_COMPLEXITIES,
  HARMONY_STYLES,
  type ChordComplexity,
  type HarmonyStyle,
} from "../../types/harmony";
import {
  ARRANGEMENT_STYLES,
  type ArrangementStyle,
} from "../../types/arrangement";

const OPENROUTER_API_URL =
  "https://openrouter.ai/api/v1/chat/completions";

const MODEL =
  process.env.OPENROUTER_MODEL ??
  "openrouter/free";

const REQUEST_TIMEOUT_MS = 25_000;
const MAX_ATTEMPTS = 2;

interface GenerateSongRequest {
  generationType?: unknown;
  songIdea?: string;
  currentConcept?: string;
  currentLyrics?: string;
  revisionInstruction?: string;
  chordComplexity?: unknown;
  harmonyStyle?: unknown;
  currentChords?: string;
  currentArrangement?: string;
  arrangementStyle?: unknown;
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

function containsRequiredHeadings(
  response: string,
  requiredHeadings: string[],
) {
  const normalizedLines = response.split(/\r?\n/).map((line) =>
    line
      .trim()
      .replace(/^#{1,6}\s*/, "")
      .replace(/^\*\*(.*?)\*\*(.*)$/, "$1$2")
      .trim()
      .toLowerCase(),
  );

  return requiredHeadings.every((heading) => {
    const normalizedHeading = heading.toLowerCase();

    return normalizedLines.some(
      (line) =>
        line === normalizedHeading ||
        line.startsWith(`${normalizedHeading}:`),
    );
  });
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
  requiredHeadings,
  artifactName,
  attempt,
}: {
  apiKey: string;
  systemPrompt: string;
  userPrompt: string;
  requiredHeadings: string[];
  artifactName: "song concept" | "lyrics" | "chord progression" | "arrangement";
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
        max_tokens: artifactName === "arrangement" ? 2600 : 1400,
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
        error: `The selected model returned no ${artifactName}.`,
        retryable: true,
      };
    }

    if (!containsRequiredHeadings(generatedResponse, requiredHeadings)) {
      console.error("OpenRouter returned malformed song content:", {
        attempt,
        model: data.model,
        preview: generatedResponse.slice(0, 300),
      });

      return {
        success: false,
        model: data.model,
        error:
          `The selected model did not return complete Dozi ${artifactName}.`,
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
  const currentLyrics = body.currentLyrics?.trim();
  const currentChords = body.currentChords?.trim();
  const currentArrangement = body.currentArrangement?.trim();
  const revisionInstruction =
    body.revisionInstruction?.trim();
  const requestedGenerationType = body.generationType;

  if (
    requestedGenerationType !== undefined &&
    requestedGenerationType !== "concept" &&
    requestedGenerationType !== "lyrics" &&
    requestedGenerationType !== "chords" &&
    requestedGenerationType !== "arrangement"
  ) {
    return NextResponse.json(
      {
        success: false,
        error: "generationType must be concept, lyrics, chords, or arrangement.",
      },
      { status: 400 },
    );
  }

  const generationType: GenerationType =
    requestedGenerationType ?? "concept";

  if (!songIdea) {
    return NextResponse.json(
      {
        success: false,
        error: "songIdea is required.",
      },
      { status: 400 },
    );
  }

  if (generationType === "lyrics" && !currentConcept) {
    return NextResponse.json(
      {
        success: false,
        error: "currentConcept is required for lyrics generation.",
      },
      { status: 400 },
    );
  }

  if (generationType === "chords" && (!currentConcept || !currentLyrics)) {
    return NextResponse.json(
      {
        success: false,
        error: "currentConcept and currentLyrics are required for chord generation.",
      },
      { status: 400 },
    );
  }

  if (
    generationType === "arrangement" &&
    (!currentConcept || !currentLyrics || !currentChords)
  ) {
    return NextResponse.json(
      { success: false, error: "currentConcept, currentLyrics, and currentChords are required for arrangement generation." },
      { status: 400 },
    );
  }

  let chordComplexity: ChordComplexity = "intermediate";
  let harmonyStyle: HarmonyStyle = "follow-concept";
  let arrangementStyle: ArrangementStyle = "follow-concept";

  if (generationType === "chords") {
    const requestedChordComplexity =
      body.chordComplexity ?? chordComplexity;
    const requestedHarmonyStyle = body.harmonyStyle ?? harmonyStyle;

    if (
      typeof requestedChordComplexity !== "string" ||
      !CHORD_COMPLEXITIES.includes(
        requestedChordComplexity as ChordComplexity,
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "chordComplexity must be beginner, intermediate, or advanced.",
        },
        { status: 400 },
      );
    }

    if (
      typeof requestedHarmonyStyle !== "string" ||
      !HARMONY_STYLES.includes(requestedHarmonyStyle as HarmonyStyle)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "harmonyStyle is not supported.",
        },
        { status: 400 },
      );
    }

    chordComplexity = requestedChordComplexity as ChordComplexity;
    harmonyStyle = requestedHarmonyStyle as HarmonyStyle;
  }

  if (generationType === "arrangement") {
    const requestedStyle = body.arrangementStyle ?? arrangementStyle;
    if (
      typeof requestedStyle !== "string" ||
      !ARRANGEMENT_STYLES.includes(requestedStyle as ArrangementStyle)
    ) {
      return NextResponse.json(
        { success: false, error: "arrangementStyle is not supported." },
        { status: 400 },
      );
    }
    arrangementStyle = requestedStyle as ArrangementStyle;
  }

  const prompts = createGenerationPrompts({
    generationType,
    songIdea,
    currentConcept,
    currentLyrics,
    revisionInstruction,
    chordComplexity,
    harmonyStyle,
    currentChords,
    currentArrangement,
    arrangementStyle,
  });

  let finalError =
    `Dozi could not generate complete ${prompts.artifactName}.`;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const result = await callOpenRouter({
      apiKey,
      systemPrompt: prompts.systemPrompt,
      userPrompt: prompts.userPrompt,
      requiredHeadings: prompts.requiredHeadings,
      artifactName: prompts.artifactName,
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

import type { SongSection } from "../SongResultCards";
import { recognizedHeadings } from "./parserConfig";

function normalizeGeneratedText(value: string) {
  return value
    .replace(/\$\\rightarrow\$/g, "→")
    .replace(/\\rightarrow/g, "→");
}

function escapeRegularExpression(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function parseSongResponse(responseText: string): SongSection[] {
  const lines = responseText.split(/\r?\n/);
  const sections: SongSection[] = [];

  let currentHeading = "Song Concept";
  let currentContent: string[] = [];

  const saveCurrentSection = () => {
    const content = currentContent.join("\n").trim();

    if (content) {
      sections.push({
        heading: currentHeading,
        content,
      });
    }

    currentContent = [];
  };

  for (const originalLine of lines) {
    const trimmedLine = originalLine.trim();

    if (!trimmedLine) {
      if (currentContent.length > 0) {
        currentContent.push("");
      }

      continue;
    }

    const cleanedLine = trimmedLine
      .replace(/^#{1,6}\s*/, "")
      .replace(/^\*\*(.*?)\*\*$/, "$1")
      .trim();

    const exactHeading = recognizedHeadings.find(
      (heading) =>
        cleanedLine.replace(/:$/, "").toLowerCase() ===
        heading.toLowerCase(),
    );

    if (exactHeading) {
      saveCurrentSection();
      currentHeading = exactHeading;
      continue;
    }

    const inlineHeading = recognizedHeadings.find((heading) => {
      const escapedHeading = escapeRegularExpression(heading);

      return new RegExp(
        `^(?:\\*\\*)?${escapedHeading}(?:\\*\\*)?\\s*:`,
        "i",
      ).test(trimmedLine);
    });

    if (inlineHeading) {
      saveCurrentSection();
      currentHeading = inlineHeading;

      const escapedHeading = escapeRegularExpression(inlineHeading);

      const inlineContent = trimmedLine
        .replace(
          new RegExp(
            `^(?:\\*\\*)?${escapedHeading}(?:\\*\\*)?\\s*:\\s*`,
            "i",
          ),
          "",
        )
        .trim();

      if (inlineContent) {
        currentContent.push(normalizeGeneratedText(inlineContent));
      }

      continue;
    }

    currentContent.push(normalizeGeneratedText(originalLine));
  }

  saveCurrentSection();

  return sections;
}
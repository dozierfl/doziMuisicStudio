"use client";

import Link from "next/link";
import { useState } from "react";
import { refinementButtons } from "../components/lib/refinementButtons";

interface SongSection {
  heading: string;
  content: string;
}

const recognizedHeadings = [
  "Song Title",
  "Title",
  "Genre",
  "Mood",
  "Tempo",
  "Key",
  "Key Themes",
  "Song Structure",
  "Concept",
  "Verse 1 Starter",
  "Verse Starter",
  "Chorus Starter",
  "Bridge",
  "Production Notes",
  "Commercial Potential (1-10)",
  "Commercial Potential",
];

function parseSongResponse(responseText: string): SongSection[] {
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
        cleanedLine.replace(/:$/, "").toLowerCase() === heading.toLowerCase(),
    );

    if (exactHeading) {
      saveCurrentSection();
      currentHeading = exactHeading;
      continue;
    }

    const inlineHeading = recognizedHeadings.find((heading) => {
      const escapedHeading = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      return new RegExp(
        `^(?:\\*\\*)?${escapedHeading}(?:\\*\\*)?\\s*:`,
        "i",
      ).test(trimmedLine);
    });

    if (inlineHeading) {
      saveCurrentSection();
      currentHeading = inlineHeading;

      const escapedHeading = inlineHeading.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&",
      );

      const inlineContent = trimmedLine
        .replace(
          new RegExp(`^(?:\\*\\*)?${escapedHeading}(?:\\*\\*)?\\s*:\\s*`, "i"),
          "",
        )
        .trim();

      if (inlineContent) {
        currentContent.push(inlineContent);
      }

      continue;
    }

    currentContent.push(originalLine);
  }

  saveCurrentSection();

  return sections;
}

function getSectionIcon(heading: string) {
  const normalizedHeading = heading.toLowerCase();

  if (normalizedHeading.includes("title")) return "♪";
  if (normalizedHeading.includes("genre")) return "G";
  if (normalizedHeading.includes("mood")) return "M";
  if (normalizedHeading.includes("tempo")) return "B";
  if (normalizedHeading.includes("theme")) return "T";
  if (normalizedHeading.includes("structure")) return "S";
  if (normalizedHeading.includes("concept")) return "C";

  if (
    normalizedHeading.includes("verse") ||
    normalizedHeading.includes("chorus") ||
    normalizedHeading.includes("bridge")
  ) {
    return "L";
  }

  if (normalizedHeading.includes("production")) return "P";
  if (normalizedHeading.includes("commercial")) return "★";

  return "D";
}

export default function CreateSong() {
  const [songIdea, setSongIdea] = useState("");
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [revisionType, setRevisionType] = useState("");

  const handleGenerate = async () => {
    setError("");
    setResponse("");

    if (!songIdea.trim()) {
      setError("Please describe your song idea first.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/generate-song", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          songIdea,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error ?? "Failed to generate song concept.");
        return;
      }

      setResponse(data.response);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevision = async (instruction: string) => {
    if (!response || isLoading) {
      return;
    }

    setError("");
    setIsLoading(true);
    setRevisionType(instruction);

    try {
      const res = await fetch("/api/generate-song", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          songIdea,
          currentConcept: response,
          revisionInstruction: instruction,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error ?? "Failed to revise song concept.");
        return;
      }

      setResponse(data.response);
    } catch {
      setError("Something went wrong while revising the song.");
    } finally {
      setIsLoading(false);
      setRevisionType("");
    }
  };

  const songSections = response ? parseSongResponse(response) : [];

  return (
    <main className="min-h-screen bg-[#202124] text-white">
      <header className="border-b border-white/10 bg-[#292a2d]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
          <div>
            <Link
              href="/"
              className="text-xl font-bold tracking-tight text-white transition-colors hover:text-violet-300"
            >
              Dozi Music Studio
            </Link>

            <p className="mt-1 text-sm text-zinc-400">AI Song Architect</p>
          </div>

          <Link
            href="/"
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:border-violet-400/60 hover:bg-violet-500/10 hover:text-white"
          >
            Back Home
          </Link>
        </div>
      </header>

      <section className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-3xl">
          <section className="rounded-3xl border border-white/10 bg-[#292a2d] p-6 shadow-2xl shadow-black/25 sm:p-9">
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-violet-300">
                Start creating
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Create a New Song
              </h1>

              <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-zinc-400">
                Describe your idea, story, emotion, genre, or production
                direction. Dozi will develop it into a complete song concept.
              </p>
            </div>

            <div className="mt-8">
              <label
                htmlFor="songIdea"
                className="block text-sm font-semibold text-zinc-200"
              >
                Describe your song idea
              </label>

              <textarea
                id="songIdea"
                value={songIdea}
                onChange={(event) => setSongIdea(event.target.value)}
                disabled={isLoading}
                className="mt-3 min-h-44 w-full resize-y rounded-2xl border border-zinc-600 bg-[#1b1c1f] px-5 py-4 text-base leading-7 text-white outline-none transition placeholder:text-zinc-500 focus:border-violet-400 focus:ring-4 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                placeholder="Example: A soulful R&B song about a father and daughter rebuilding their relationship after years apart..."
              />

              <div className="mt-2 flex items-center justify-between gap-4 text-sm text-zinc-500">
                <span>Include as much or as little detail as you like.</span>
                <span>{songIdea.length} characters</span>
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={isLoading}
                className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl bg-violet-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-violet-950/30 transition-colors hover:bg-violet-500 focus:outline-none focus:ring-4 focus:ring-violet-500/30 disabled:cursor-not-allowed disabled:bg-violet-600/50 disabled:text-white/70"
              >
                {isLoading && (
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  />
                )}

                {isLoading ? "Generating..." : "Generate Song Concept"}
              </button>
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-red-400/25 bg-red-950/40 px-5 py-4 text-sm leading-6 text-red-200"
            >
              {error}
            </div>
          )}

          {response && (
            <section className="mt-8">
              <div className="rounded-3xl border border-violet-400/20 bg-gradient-to-r from-violet-500/15 to-fuchsia-500/10 px-6 py-6 shadow-2xl shadow-black/20 sm:px-8">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-300">
                  Dozi Song Architect
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Your AI-generated song concept is ready
                </h2>

                <p className="mt-2 text-sm text-zinc-400">
                  Review each section of the creative direction below.
                </p>
              </div>

              <div className="mt-5 grid gap-5">
                {songSections.map((section, index) => (
                  <article
                    key={`${section.heading}-${index}`}
                    className="rounded-3xl border border-white/10 bg-[#292a2d] p-6 shadow-xl shadow-black/15 sm:p-8"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-sm font-bold text-violet-300">
                        {getSectionIcon(section.heading)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold text-white">
                          {section.heading}
                        </h3>

                        <div className="mt-3 whitespace-pre-wrap text-base leading-8 text-zinc-300">
                          {section.content}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-8 rounded-3xl border border-white/10 bg-[#292a2d] p-6 shadow-xl shadow-black/15 sm:p-8">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-300">
                  Refine this concept
                </p>

                <h3 className="mt-2 text-2xl font-bold text-white">
                  What should Dozi improve?
                </h3>

                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  Choose one direction. Dozi will preserve the core idea and
                  create a complete revised version.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {refinementButtons.map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      onClick={() => handleRevision(option.instruction)}
                      disabled={isLoading}
                      className="rounded-2xl border border-white/10 bg-[#1b1c1f] px-5 py-4 text-left transition hover:border-violet-400/50 hover:bg-violet-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="block font-semibold text-white">
                        {isLoading && revisionType === option.instruction
                          ? "Revising..."
                          : option.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>
      </section>
    </main>
  );
}

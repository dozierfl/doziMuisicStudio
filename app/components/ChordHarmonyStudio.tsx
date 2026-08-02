"use client";

import { useState } from "react";

import {
  CHORD_COMPLEXITIES,
  HARMONY_STYLES,
  formatChordComplexity,
  formatHarmonyStyle,
  type ChordComplexity,
  type HarmonyStyle,
} from "../types/harmony";
import type { CreativeAssetVersion } from "../types/songProject";
import { parseSongResponse } from "./lib/songParser";
import VersionHistory from "./VersionHistory";

interface ChordHarmonyStudioProps {
  hasConcept: boolean;
  hasLyrics: boolean;
  chordContent: string;
  versions: CreativeAssetVersion[];
  currentVersionId: number | null;
  isLoading: boolean;
  onGenerate: (
    complexity: ChordComplexity,
    style: HarmonyStyle,
  ) => void;
  onSelectVersion: (version: CreativeAssetVersion) => void;
}

const PROGRESSION_HEADINGS = new Set([
  "Verse",
  "Pre-Chorus",
  "Chorus",
  "Verse 2",
  "Bridge",
]);

export default function ChordHarmonyStudio({
  hasConcept,
  hasLyrics,
  chordContent,
  versions,
  currentVersionId,
  isLoading,
  onGenerate,
  onSelectVersion,
}: ChordHarmonyStudioProps) {
  const [complexity, setComplexity] =
    useState<ChordComplexity>("intermediate");
  const [style, setStyle] = useState<HarmonyStyle>("follow-concept");
  const sections = chordContent ? parseSongResponse(chordContent) : [];
  const canGenerate = hasConcept && hasLyrics;

  return (
    <section aria-labelledby="harmony-studio-heading">
      <header className="rounded-3xl border border-amber-400/20 bg-gradient-to-r from-amber-500/15 to-orange-500/10 px-6 py-6 shadow-2xl shadow-black/20 sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-300">
          Dozi Chord & Harmony Studio
        </p>

        <h2 id="harmony-studio-heading" className="mt-2 text-2xl font-bold">
          Compose the harmonic world of your song
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
          Generate section-by-section progressions that follow the active
          concept and lyrics, with playable voicings and an explanation of why
          the harmony works.
        </p>

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-zinc-200">
            Complexity
          </legend>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {CHORD_COMPLEXITIES.map((option) => (
              <label
                key={option}
                className={`cursor-pointer rounded-xl border px-4 py-3 transition ${
                  complexity === option
                    ? "border-amber-400 bg-amber-500/15 text-white"
                    : "border-white/10 bg-[#1b1c1f] text-zinc-400 hover:border-amber-400/50"
                }`}
              >
                <input
                  type="radio"
                  name="chord-complexity"
                  value={option}
                  checked={complexity === option}
                  onChange={() => setComplexity(option)}
                  disabled={isLoading}
                  className="sr-only"
                />
                <span className="font-semibold">
                  {formatChordComplexity(option)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="mt-5 block text-sm font-semibold text-zinc-200">
          Harmonic style
          <select
            value={style}
            onChange={(event) =>
              setStyle(event.target.value as HarmonyStyle)
            }
            disabled={isLoading}
            className="mt-2 block w-full rounded-xl border border-white/15 bg-[#1b1c1f] px-4 py-3 text-white outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 disabled:opacity-50"
          >
            {HARMONY_STYLES.map((option) => (
              <option key={option} value={option}>
                {formatHarmonyStyle(option)}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => onGenerate(complexity, style)}
          disabled={!canGenerate || isLoading}
          className="mt-6 rounded-xl bg-amber-600 px-5 py-3 font-semibold text-white transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading
            ? "Composing Harmony..."
            : versions.length === 0
              ? "Generate Chords"
              : "Generate New Chord Version"}
        </button>

        {!canGenerate && (
          <p className="mt-3 text-sm text-amber-200">
            Generate a song concept and lyrics before composing harmony.
          </p>
        )}
      </header>

      {chordContent && (
        <>
          <div className="mt-5 grid gap-5">
            {sections.map((section, index) => (
              <article
                key={`${section.heading}-${index}`}
                className="rounded-3xl border border-white/10 bg-[#292a2d] p-6 shadow-xl shadow-black/15 sm:p-8"
              >
                <h3 className="text-lg font-bold text-amber-200">
                  {section.heading}
                </h3>

                <div
                  className={`mt-4 whitespace-pre-wrap text-zinc-200 ${
                    PROGRESSION_HEADINGS.has(section.heading)
                      ? "font-mono text-lg leading-9 text-amber-100"
                      : "text-base leading-8"
                  }`}
                >
                  {section.content}
                </div>
              </article>
            ))}
          </div>

          <VersionHistory
            versions={versions}
            activeVersionId={currentVersionId}
            isLoading={isLoading}
            onSelectVersion={onSelectVersion}
          />
        </>
      )}
    </section>
  );
}

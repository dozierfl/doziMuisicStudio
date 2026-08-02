"use client";

import type { CreativeAssetVersion } from "../types/songProject";
import { parseSongResponse } from "./lib/songParser";
import VersionHistory from "./VersionHistory";

interface LyricsStudioProps {
  hasConcept: boolean;
  lyricsContent: string;
  versions: CreativeAssetVersion[];
  currentVersionId: number | null;
  isLoading: boolean;
  onGenerate: () => void;
  onSelectVersion: (version: CreativeAssetVersion) => void;
}

export default function LyricsStudio({
  hasConcept,
  lyricsContent,
  versions,
  currentVersionId,
  isLoading,
  onGenerate,
  onSelectVersion,
}: LyricsStudioProps) {
  const sections = lyricsContent ? parseSongResponse(lyricsContent) : [];

  return (
    <section aria-labelledby="lyrics-studio-heading">
      <header className="rounded-3xl border border-fuchsia-400/20 bg-gradient-to-r from-fuchsia-500/15 to-violet-500/10 px-6 py-6 shadow-2xl shadow-black/20 sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-fuchsia-300">
          Dozi Lyrics Studio
        </p>

        <h2 id="lyrics-studio-heading" className="mt-2 text-2xl font-bold">
          Turn your concept into complete lyrics
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
          Dozi uses the concept version you are currently viewing to create an
          original, structured lyric draft. Every new draft is saved as a
          separate version.
        </p>

        <button
          type="button"
          onClick={onGenerate}
          disabled={!hasConcept || isLoading}
          className="mt-6 rounded-xl bg-fuchsia-600 px-5 py-3 font-semibold text-white transition hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading
            ? "Writing Lyrics..."
            : versions.length === 0
              ? "Generate Lyrics"
              : "Generate New Lyrics Version"}
        </button>

        {!hasConcept && (
          <p className="mt-3 text-sm text-amber-200">
            Generate a song concept before opening Lyrics Studio.
          </p>
        )}
      </header>

      {lyricsContent && (
        <>
          <div className="mt-5 grid gap-5">
            {sections.map((section, index) => (
              <article
                key={`${section.heading}-${index}`}
                className="rounded-3xl border border-white/10 bg-[#292a2d] p-6 shadow-xl shadow-black/15 sm:p-8"
              >
                <h3 className="text-lg font-bold text-fuchsia-200">
                  {section.heading}
                </h3>

                <div className="mt-4 whitespace-pre-wrap text-base leading-8 text-zinc-200">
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

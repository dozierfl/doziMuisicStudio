"use client";

import Link from "next/link";
import { useState } from "react";

import RefinementPanel from "../components/RefinementPanel";
import SongInputCard from "../components/SongInputCard";
import SongResultCards from "../components/SongResultCards";
import VersionHistory, { type SongVersion } from "../components/VersionHistory";
import { refinementButtons } from "../components/lib/refinementButtons";
import { parseSongResponse } from "../components/lib/songParser";

interface GenerateSongApiResponse {
  success?: boolean;
  response?: string;
  error?: string;
  model?: string;
  attempts?: number;
}

export default function CreateSong() {
  const [songIdea, setSongIdea] = useState("");
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [revisionType, setRevisionType] = useState("");
  const [versions, setVersions] = useState<SongVersion[]>([]);
  const [activeVersionId, setActiveVersionId] = useState<number | null>(null);

  const handleGenerate = async () => {
    setError("");

    if (!songIdea.trim()) {
      setError("Please describe your song idea first.");
      return;
    }

    setResponse("");
    setVersions([]);
    setActiveVersionId(null);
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

      const data = (await res.json()) as GenerateSongApiResponse;

      if (!res.ok || !data.success || !data.response) {
        setError(data.error ?? "Failed to generate song concept.");
        return;
      }

      const originalVersion: SongVersion = {
        id: 1,
        label: "Original",
        response: data.response,
      };

      setResponse(data.response);
      setVersions([originalVersion]);
      setActiveVersionId(originalVersion.id);
    } catch (requestError) {
      console.error("Generate song request failed:", requestError);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevision = async (label: string, instruction: string) => {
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

      const data = (await res.json()) as GenerateSongApiResponse;

      if (!res.ok || !data.success || !data.response) {
        setError(data.error ?? "Failed to revise song concept.");
        return;
      }

      const newVersion: SongVersion = {
        id: versions.length + 1,
        label,
        response: data.response,
      };

      setVersions((currentVersions) => [...currentVersions, newVersion]);
      setResponse(data.response);
      setActiveVersionId(newVersion.id);
    } catch (requestError) {
      console.error("Revise song request failed:", requestError);
      setError("Something went wrong while revising the song.");
    } finally {
      setIsLoading(false);
      setRevisionType("");
    }
  };

  const handleSelectVersion = (version: SongVersion) => {
    if (isLoading) {
      return;
    }

    setError("");
    setResponse(version.response);
    setActiveVersionId(version.id);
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
          <SongInputCard
            songIdea={songIdea}
            isLoading={isLoading}
            isRevising={Boolean(revisionType)}
            onSongIdeaChange={setSongIdea}
            onGenerate={handleGenerate}
          />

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
              <SongResultCards sections={songSections} />

              <VersionHistory
                versions={versions}
                activeVersionId={activeVersionId}
                isLoading={isLoading}
                onSelectVersion={handleSelectVersion}
              />

              <RefinementPanel
                options={refinementButtons}
                isLoading={isLoading}
                revisionType={revisionType}
                onRevision={handleRevision}
              />
            </section>
          )}
        </div>
      </section>
    </main>
  );
}

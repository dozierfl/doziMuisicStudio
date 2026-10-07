"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import ChordHarmonyStudio from "../components/ChordHarmonyStudio";
import ArrangementStudio from "../components/ArrangementStudio";
import VoiceStudio from "../components/VoiceStudio";
import MusicStudio from "../components/MusicStudio";
import LyricsStudio from "../components/LyricsStudio";
import ProjectHeader, {
  type ProjectSaveStatus,
} from "../components/ProjectHeader";
import RefinementPanel from "../components/RefinementPanel";
import SongInputCard from "../components/SongInputCard";
import SongResultCards from "../components/SongResultCards";
import VersionHistory from "../components/VersionHistory";
import WorkspaceTabs, {
  type WorkspaceStudio,
} from "../components/WorkspaceTabs";
import {
  formatArrangementStyle,
  type ArrangementStyle,
} from "../types/arrangement";
import {
  deleteSongProject,
  loadSongProject,
  saveSongProject,
} from "../components/lib/projectStorage";
import { refinementButtons } from "../components/lib/refinementButtons";
import { parseSongResponse } from "../components/lib/songParser";
import {
  formatChordComplexity,
  formatHarmonyStyle,
  type ChordComplexity,
  type HarmonyStyle,
} from "../types/harmony";
import {
  createEmptyCreativeAsset,
  getCurrentAssetContent,
  getNextVersionId,
  type CreativeAssetVersion,
  type SongProject,
} from "../types/songProject";
import { createEmptyVoiceAsset, type VocalSection, type VocalSettings, type VoiceProfile, type VoiceVersion } from "../types/voice";
import { createEmptyMusicAsset, type MusicGenerationMode, type MusicVersion } from "../types/music";
import type { GeneratedMusicTrack } from "../lib/music/types";

interface GenerateSongApiResponse {
  success?: boolean;
  response?: string;
  error?: string;
  model?: string;
  attempts?: number;
}

function createProjectId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `dozi-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function createEmptyProject(): SongProject {
  const now = new Date().toISOString();

  return {
    id: createProjectId(),
    title: "Untitled Song",
    songIdea: "",
    concept: createEmptyCreativeAsset(),
    lyrics: createEmptyCreativeAsset(),
    chords: createEmptyCreativeAsset(),
    arrangement: createEmptyCreativeAsset(),
    voice: createEmptyVoiceAsset(),
    music: createEmptyMusicAsset(),
    createdAt: now,
    updatedAt: now,
  };
}

function createInitialProject(): SongProject {
  return {
    id: "",
    title: "Untitled Song",
    songIdea: "",
    concept: createEmptyCreativeAsset(),
    lyrics: createEmptyCreativeAsset(),
    chords: createEmptyCreativeAsset(),
    arrangement: createEmptyCreativeAsset(),
    voice: createEmptyVoiceAsset(),
    music: createEmptyMusicAsset(),
    createdAt: "",
    updatedAt: "",
  };
}

function extractGeneratedTitle(responseText: string) {
  const sections = parseSongResponse(responseText);

  const titleSection = sections.find((section) => {
    const heading = section.heading.toLowerCase();

    return heading === "song title" || heading === "title";
  });

  if (!titleSection) {
    return "";
  }

  return titleSection.content
    .split("\n")[0]
    .replace(/\*\*/g, "")
    .replace(/[`"]/g, "")
    .replace(/[“”]/g, "")
    .replace(/^'+|'+$/g, "")
    .replace(/\s+/g, " ")
    .replace(/[:-]+$/g, "")
    .trim();
}

export default function CreateSong() {
  const [project, setProject] = useState<SongProject>(createInitialProject);

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [revisionType, setRevisionType] = useState("");
  const [activeStudio, setActiveStudio] =
    useState<WorkspaceStudio>("concept");
  const [isGeneratingLyrics, setIsGeneratingLyrics] = useState(false);
  const [isGeneratingChords, setIsGeneratingChords] = useState(false);
  const [isGeneratingArrangement, setIsGeneratingArrangement] = useState(false);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [hasLoadedProject, setHasLoadedProject] = useState(false);
  const [saveStatus, setSaveStatus] = useState<ProjectSaveStatus>("saved");

  useEffect(() => {
    const loadTimer = window.setTimeout(() => {
      const searchParameters = new URLSearchParams(window.location.search);

      const requestedProjectId = searchParameters.get("id");
      const savedProject = loadSongProject(requestedProjectId);
      const projectToLoad = savedProject ?? createEmptyProject();

      saveSongProject(projectToLoad);
      setProject(projectToLoad);
      setHasLoadedProject(true);
      setSaveStatus("saved");

      window.history.replaceState(
        {},
        "",
        `/create-song?id=${encodeURIComponent(projectToLoad.id)}`,
      );
    }, 0);

    return () => {
      window.clearTimeout(loadTimer);
    };
  }, []);

  const {
    id: projectId,
    title: projectTitle,
    songIdea,
    concept,
    lyrics,
    chords,
    arrangement,
    voice,
    music,
    createdAt,
  } = project;

  useEffect(() => {
    if (!hasLoadedProject || !projectId || !createdAt) {
      return;
    }

    const statusTimer = window.setTimeout(() => {
      setSaveStatus("saving");
    }, 0);

    const saveTimer = window.setTimeout(() => {
      const savedAt = new Date().toISOString();

      const savedProject: SongProject = {
        id: projectId,
        title: projectTitle.trim() || "Untitled Song",
        songIdea,
        concept,
        lyrics,
        chords,
        arrangement,
        voice,
        music,
        createdAt,
        updatedAt: savedAt,
      };

      saveSongProject(savedProject);

      setProject((currentProject) => {
        if (currentProject.id !== projectId) {
          return currentProject;
        }

        return {
          ...currentProject,
          updatedAt: savedAt,
        };
      });

      setSaveStatus("saved");
    }, 500);

    return () => {
      window.clearTimeout(statusTimer);
      window.clearTimeout(saveTimer);
    };
  }, [
    concept,
    createdAt,
    hasLoadedProject,
    projectId,
    projectTitle,
    songIdea,
    lyrics,
    chords,
    arrangement,
    voice,
    music,
  ]);

  const handleProjectRename = (title: string) => {
    setProject((currentProject) => ({
      ...currentProject,
      title: title.trim() || "Untitled Song",
    }));
  };

  const handleNewProject = () => {
    const newProject = createEmptyProject();

    saveSongProject(newProject);
    setProject(newProject);
    setError("");
    setRevisionType("");
    setActiveStudio("concept");
    setSaveStatus("saving");

    window.history.pushState(
      {},
      "",
      `/create-song?id=${encodeURIComponent(newProject.id)}`,
    );
  };

  const handleDeleteProject = () => {
    const shouldDelete = window.confirm(
      `Delete "${project.title || "Untitled Song"}"? This cannot be undone.`,
    );

    if (!shouldDelete) {
      return;
    }

    deleteSongProject(project.id);
    window.location.href = "/";
  };

  const handleGenerate = async () => {
    setError("");

    if (!project.songIdea.trim()) {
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
          songIdea: project.songIdea,
        }),
      });

      const data = (await res.json()) as GenerateSongApiResponse;

      if (!res.ok || !data.success || !data.response) {
        setError(data.error ?? "Failed to generate song concept.");
        return;
      }

      const generatedResponse = data.response;

      const originalVersion: CreativeAssetVersion = {
        id: 1,
        label: "Original",
        content: generatedResponse,
      };

      setProject((currentProject) => {
        const isUntitled =
          !currentProject.title.trim() ||
          currentProject.title.trim().toLowerCase() === "untitled song";

        const generatedTitle = isUntitled
          ? extractGeneratedTitle(generatedResponse)
          : "";

        return {
          ...currentProject,
          title: generatedTitle || currentProject.title || "Untitled Song",
          concept: {
            currentVersionId: originalVersion.id,
            versions: [originalVersion],
          },
        };
      });
    } catch (requestError) {
      console.error("Generate song request failed:", requestError);

      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevision = async (label: string, instruction: string) => {
    const currentConcept = getCurrentAssetContent(project.concept);

    if (!currentConcept || isLoading) {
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
          songIdea: project.songIdea,
          currentConcept,
          revisionInstruction: instruction,
        }),
      });

      const data = (await res.json()) as GenerateSongApiResponse;

      if (!res.ok || !data.success || !data.response) {
        setError(data.error ?? "Failed to revise song concept.");
        return;
      }

      const revisedResponse = data.response;

      setProject((currentProject) => {
        const nextVersionId = getNextVersionId(currentProject.concept);

        const newVersion: CreativeAssetVersion = {
          id: nextVersionId,
          label,
          content: revisedResponse,
        };

        return {
          ...currentProject,
          concept: {
            currentVersionId: newVersion.id,
            versions: [...currentProject.concept.versions, newVersion],
          },
        };
      });
    } catch (requestError) {
      console.error("Revise song request failed:", requestError);

      setError("Something went wrong while revising the song.");
    } finally {
      setIsLoading(false);
      setRevisionType("");
    }
  };

  const handleSelectVersion = (version: CreativeAssetVersion) => {
    if (isLoading) {
      return;
    }

    setError("");

    setProject((currentProject) => ({
      ...currentProject,
      concept: {
        ...currentProject.concept,
        currentVersionId: version.id,
      },
    }));
  };

  const handleGenerateLyrics = async () => {
    const conceptForLyrics = getCurrentAssetContent(project.concept);

    if (!conceptForLyrics || isLoading) {
      return;
    }

    setError("");
    setIsLoading(true);
    setIsGeneratingLyrics(true);

    try {
      const res = await fetch("/api/generate-song", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          generationType: "lyrics",
          songIdea: project.songIdea,
          currentConcept: conceptForLyrics,
        }),
      });

      const data = (await res.json()) as GenerateSongApiResponse;

      if (!res.ok || !data.success || !data.response) {
        setError(data.error ?? "Failed to generate lyrics.");
        return;
      }

      const generatedLyrics = data.response;

      setProject((currentProject) => {
        const nextVersionId = getNextVersionId(currentProject.lyrics);
        const newVersion: CreativeAssetVersion = {
          id: nextVersionId,
          label:
            currentProject.lyrics.versions.length === 0
              ? "Original"
              : `Draft ${nextVersionId}`,
          content: generatedLyrics,
        };

        return {
          ...currentProject,
          lyrics: {
            currentVersionId: newVersion.id,
            versions: [...currentProject.lyrics.versions, newVersion],
          },
        };
      });
    } catch (requestError) {
      console.error("Generate lyrics request failed:", requestError);
      setError("Something went wrong while generating lyrics.");
    } finally {
      setIsLoading(false);
      setIsGeneratingLyrics(false);
    }
  };

  const handleSelectLyricsVersion = (version: CreativeAssetVersion) => {
    if (isLoading) {
      return;
    }

    setError("");
    setProject((currentProject) => ({
      ...currentProject,
      lyrics: {
        ...currentProject.lyrics,
        currentVersionId: version.id,
      },
    }));
  };

  const handleGenerateChords = async (
    complexity: ChordComplexity,
    style: HarmonyStyle,
  ) => {
    const conceptForChords = getCurrentAssetContent(project.concept);
    const lyricsForChords = getCurrentAssetContent(project.lyrics);

    if (!conceptForChords || !lyricsForChords || isLoading) {
      return;
    }

    setError("");
    setIsLoading(true);
    setIsGeneratingChords(true);

    try {
      const res = await fetch("/api/generate-song", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          generationType: "chords",
          songIdea: project.songIdea,
          currentConcept: conceptForChords,
          currentLyrics: lyricsForChords,
          chordComplexity: complexity,
          harmonyStyle: style,
        }),
      });

      const data = (await res.json()) as GenerateSongApiResponse;

      if (!res.ok || !data.success || !data.response) {
        setError(data.error ?? "Failed to generate a chord progression.");
        return;
      }

      const generatedChords = data.response;

      setProject((currentProject) => {
        const nextVersionId = getNextVersionId(currentProject.chords);
        const newVersion: CreativeAssetVersion = {
          id: nextVersionId,
          label: `${formatHarmonyStyle(style)} · ${formatChordComplexity(complexity)}`,
          content: generatedChords,
        };

        return {
          ...currentProject,
          chords: {
            currentVersionId: newVersion.id,
            versions: [...currentProject.chords.versions, newVersion],
          },
        };
      });
    } catch (requestError) {
      console.error("Generate chords request failed:", requestError);
      setError("Something went wrong while generating chords.");
    } finally {
      setIsLoading(false);
      setIsGeneratingChords(false);
    }
  };

  const handleSelectChordVersion = (version: CreativeAssetVersion) => {
    if (isLoading) {
      return;
    }

    setError("");
    setProject((currentProject) => ({
      ...currentProject,
      chords: {
        ...currentProject.chords,
        currentVersionId: version.id,
      },
    }));
  };

  const handleGenerateArrangement = async (
    style: ArrangementStyle,
    refinementInstruction?: string,
  ) => {
    const currentConcept = getCurrentAssetContent(project.concept);
    const currentLyrics = getCurrentAssetContent(project.lyrics);
    const currentChords = getCurrentAssetContent(project.chords);
    if (!currentConcept || !currentLyrics || !currentChords || isLoading) return;

    setError("");
    setIsLoading(true);
    setIsGeneratingArrangement(true);
    try {
      const res = await fetch("/api/generate-song", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generationType: "arrangement",
          songIdea: project.songIdea,
          currentConcept,
          currentLyrics,
          currentChords,
          currentArrangement: getCurrentAssetContent(project.arrangement),
          arrangementStyle: style,
          revisionInstruction: refinementInstruction,
        }),
      });
      const data = (await res.json()) as GenerateSongApiResponse;
      if (!res.ok || !data.success || !data.response) {
        setError(data.error ?? "Failed to generate an arrangement.");
        return;
      }
      setProject((currentProject) => {
        const nextVersionId = getNextVersionId(currentProject.arrangement);
        const version: CreativeAssetVersion = {
          id: nextVersionId,
          label: refinementInstruction ?? (currentProject.arrangement.versions.length ? formatArrangementStyle(style) : "Original"),
          content: data.response!,
        };
        return { ...currentProject, arrangement: { currentVersionId: version.id, versions: [...currentProject.arrangement.versions, version] } };
      });
    } catch (requestError) {
      console.error("Generate arrangement request failed:", requestError);
      setError("Something went wrong while generating the arrangement.");
    } finally {
      setIsLoading(false);
      setIsGeneratingArrangement(false);
    }
  };

  const handleSelectArrangementVersion = (version: CreativeAssetVersion) => {
    if (isLoading) return;
    setError("");
    setProject((currentProject) => ({ ...currentProject, arrangement: { ...currentProject.arrangement, currentVersionId: version.id } }));
  };

  const handleGenerateVoice = async (selectedVoice: VoiceProfile, section: VocalSection, settings: VocalSettings, sourceAudioDataUrl?: string) => {
    const lyrics = getCurrentAssetContent(project.lyrics);
    const arrangement = getCurrentAssetContent(project.arrangement);
    if (!lyrics || !arrangement || isLoading) return;
    setError(""); setIsLoading(true); setIsGeneratingVoice(true);
    try {
      const response = await fetch("/api/voice/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ providerId: selectedVoice.providerId, voiceId: selectedVoice.id, lyrics, arrangement, section, settings, sourceAudioDataUrl }) });
      const data = await response.json() as { success?: boolean; error?: string; audio?: { audioBase64: string; mimeType: string; fileName: string; durationSeconds: number; providerId: string } };
      if (!response.ok || !data.success || !data.audio) { setError(data.error ?? "Failed to generate vocal audio."); return; }
      setProject((currentProject) => {
        const id = currentProject.voice.versions.reduce((highest, version) => Math.max(highest, version.id), 0) + 1;
        const version: VoiceVersion = { id, label: `${selectedVoice.name} · ${section === "full-song" ? "Full Song" : section[0].toUpperCase() + section.slice(1)}`, voiceId: selectedVoice.id, voiceName: selectedVoice.name, providerId: data.audio!.providerId, section, settings, audioDataUrl: `data:${data.audio!.mimeType};base64,${data.audio!.audioBase64}`, mimeType: data.audio!.mimeType, fileName: data.audio!.fileName, durationSeconds: data.audio!.durationSeconds, favorite: false, createdAt: new Date().toISOString() };
        return { ...currentProject, voice: { currentVersionId: id, versions: [...currentProject.voice.versions, version] } };
      });
    } catch (requestError) { console.error("Generate voice request failed:", requestError); setError("Something went wrong while generating the vocal."); }
    finally { setIsLoading(false); setIsGeneratingVoice(false); }
  };

  const handleSelectVoiceVersion = (version: VoiceVersion) => setProject((current) => ({ ...current, voice: { ...current.voice, currentVersionId: version.id } }));
  const handleUpdateVoiceVersion = (version: VoiceVersion) => setProject((current) => ({ ...current, voice: { ...current.voice, versions: current.voice.versions.map((candidate) => candidate.id === version.id ? version : candidate) } }));
  const handleDeleteVoiceVersion = (version: VoiceVersion) => setProject((current) => { const versions = current.voice.versions.filter((candidate) => candidate.id !== version.id); return { ...current, voice: { versions, currentVersionId: current.voice.currentVersionId === version.id ? versions.at(-1)?.id ?? null : current.voice.currentVersionId } }; });

  const handleMusicComplete = (mode: MusicGenerationMode, taskId: string, style: string, tracks: GeneratedMusicTrack[]) => setProject((current) => {
    let nextId = current.music.versions.reduce((highest, version) => Math.max(highest, version.id), 0) + 1;
    const versions: MusicVersion[] = tracks.map((track) => ({ id: nextId++, taskId, providerId: "kie", mode, label: track.title, title: track.title, audioUrl: track.audioUrl, streamAudioUrl: track.streamAudioUrl, imageUrl: track.imageUrl, durationSeconds: track.durationSeconds, model: track.model, style: track.style ?? style, createdAt: new Date().toISOString(), favorite: false }));
    return { ...current, music: { currentVersionId: versions[0]?.id ?? current.music.currentVersionId, versions: [...current.music.versions, ...versions] } };
  });
  const handleSelectMusicVersion = (version: MusicVersion) => setProject((current) => ({ ...current, music: { ...current.music, currentVersionId: version.id } }));
  const handleUpdateMusicVersion = (version: MusicVersion) => setProject((current) => ({ ...current, music: { ...current.music, versions: current.music.versions.map((candidate) => candidate.id === version.id ? version : candidate) } }));
  const handleDeleteMusicVersion = (version: MusicVersion) => setProject((current) => { const versions = current.music.versions.filter((candidate) => candidate.id !== version.id); return { ...current, music: { versions, currentVersionId: current.music.currentVersionId === version.id ? versions.at(-1)?.id ?? null : current.music.currentVersionId } }; });

  const currentConcept = getCurrentAssetContent(project.concept);
  const currentLyrics = getCurrentAssetContent(project.lyrics);
  const currentChords = getCurrentAssetContent(project.chords);
  const currentArrangement = getCurrentAssetContent(project.arrangement);
  const songSections = currentConcept
    ? parseSongResponse(currentConcept)
    : [];

  if (!hasLoadedProject) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#202124] text-white">
        <div className="flex items-center gap-3 text-zinc-300">
          <span
            aria-hidden="true"
            className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-violet-400"
          />
          Loading your Dozi project...
        </div>
      </main>
    );
  }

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
            Project Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-3xl">
          <ProjectHeader
            title={project.title}
            createdAt={project.createdAt}
            updatedAt={project.updatedAt}
            versionCount={project.concept.versions.length}
            saveStatus={saveStatus}
            onRename={handleProjectRename}
            onNewProject={handleNewProject}
            onDeleteProject={handleDeleteProject}
          />

          <WorkspaceTabs
            activeStudio={activeStudio}
            conceptVersionCount={project.concept.versions.length}
            lyricsVersionCount={project.lyrics.versions.length}
            chordVersionCount={project.chords.versions.length}
            arrangementVersionCount={project.arrangement.versions.length}
            voiceVersionCount={project.voice.versions.length}
            musicVersionCount={project.music.versions.length}
            disabled={isLoading}
            onSelectStudio={(studio) => {
              setError("");
              setActiveStudio(studio);
            }}
          />

          {activeStudio === "concept" ? (
            <>
              <SongInputCard
                songIdea={project.songIdea}
                isLoading={isLoading}
                isRevising={Boolean(revisionType)}
                onSongIdeaChange={(value) =>
                  setProject((currentProject) => ({
                    ...currentProject,
                    songIdea: value,
                  }))
                }
                onGenerate={handleGenerate}
              />

              {currentConcept && (
                <section className="mt-8">
                  <SongResultCards sections={songSections} />

                  <VersionHistory
                    versions={project.concept.versions}
                    activeVersionId={project.concept.currentVersionId}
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
            </>
          ) : activeStudio === "lyrics" ? (
            <LyricsStudio
              hasConcept={Boolean(currentConcept)}
              lyricsContent={currentLyrics}
              versions={project.lyrics.versions}
              currentVersionId={project.lyrics.currentVersionId}
              isLoading={isGeneratingLyrics}
              onGenerate={handleGenerateLyrics}
              onSelectVersion={handleSelectLyricsVersion}
            />
          ) : activeStudio === "chords" ? (
            <ChordHarmonyStudio
              hasConcept={Boolean(currentConcept)}
              hasLyrics={Boolean(currentLyrics)}
              chordContent={currentChords}
              versions={project.chords.versions}
              currentVersionId={project.chords.currentVersionId}
              isLoading={isGeneratingChords}
              onGenerate={handleGenerateChords}
              onSelectVersion={handleSelectChordVersion}
            />
          ) : activeStudio === "arrangement" ? (
            <ArrangementStudio
              hasSong={Boolean(currentConcept && currentLyrics && currentChords)}
              content={currentArrangement}
              versions={project.arrangement.versions}
              currentVersionId={project.arrangement.currentVersionId}
              isLoading={isGeneratingArrangement}
              onGenerate={handleGenerateArrangement}
              onSelectVersion={handleSelectArrangementVersion}
            />
          ) : activeStudio === "voice" ? (
            <VoiceStudio hasLyrics={Boolean(currentLyrics)} hasArrangement={Boolean(currentArrangement)} lyrics={currentLyrics} chords={currentChords} arrangement={currentArrangement} asset={project.voice} isLoading={isGeneratingVoice} onGenerate={handleGenerateVoice} onSelect={handleSelectVoiceVersion} onUpdate={handleUpdateVoiceVersion} onDelete={handleDeleteVoiceVersion} />
          ) : (
            <MusicStudio title={project.title} lyrics={currentLyrics} arrangement={currentArrangement} asset={project.music} onComplete={handleMusicComplete} onSelect={handleSelectMusicVersion} onUpdate={handleUpdateMusicVersion} onDelete={handleDeleteMusicVersion} />
          )}

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-red-400/25 bg-red-950/40 px-5 py-4 text-sm leading-6 text-red-200"
            >
              {error}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import ProjectHeader, {
  type ProjectSaveStatus,
} from "../components/ProjectHeader";
import RefinementPanel from "../components/RefinementPanel";
import SongInputCard from "../components/SongInputCard";
import SongResultCards from "../components/SongResultCards";
import VersionHistory from "../components/VersionHistory";
import {
  clearSongProject,
  loadSongProject,
  saveSongProject,
} from "../components/lib/projectStorage";
import { refinementButtons } from "../components/lib/refinementButtons";
import { parseSongResponse } from "../components/lib/songParser";
import type { SongProject, SongVersion } from "../types/songProject";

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
    response: "",
    versions: [],
    activeVersionId: null,
    createdAt: now,
    updatedAt: now,
  };
}

function createInitialProject(): SongProject {
  return {
    id: "",
    title: "Untitled Song",
    songIdea: "",
    response: "",
    versions: [],
    activeVersionId: null,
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

function projectContainsWork(project: SongProject) {
  return Boolean(
    project.songIdea.trim() ||
    project.response.trim() ||
    project.versions.length > 0 ||
    project.title.trim().toLowerCase() !== "untitled song",
  );
}

export default function CreateSong() {
  const [project, setProject] = useState<SongProject>(createInitialProject);

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [revisionType, setRevisionType] = useState("");
  const [hasLoadedProject, setHasLoadedProject] = useState(false);
  const [saveStatus, setSaveStatus] = useState<ProjectSaveStatus>("saved");

  useEffect(() => {
    const loadTimer = window.setTimeout(() => {
      const savedProject = loadSongProject();

      setProject(savedProject ?? createEmptyProject());
      setHasLoadedProject(true);
      setSaveStatus("saved");
    }, 0);

    return () => {
      window.clearTimeout(loadTimer);
    };
  }, []);

  const {
    id: projectId,
    title: projectTitle,
    songIdea,
    response,
    versions,
    activeVersionId,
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
        response,
        versions,
        activeVersionId,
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
    activeVersionId,
    createdAt,
    hasLoadedProject,
    projectId,
    projectTitle,
    response,
    songIdea,
    versions,
  ]);

  const handleProjectRename = (title: string) => {
    setProject((currentProject) => ({
      ...currentProject,
      title: title.trim() || "Untitled Song",
    }));
  };

  const handleNewProject = () => {
    if (projectContainsWork(project)) {
      const shouldCreateProject = window.confirm(
        "Start a new song project? Your current project is saved in this browser, but only one project is supported until the project dashboard is added.",
      );

      if (!shouldCreateProject) {
        return;
      }
    }

    clearSongProject();
    setProject(createEmptyProject());
    setError("");
    setRevisionType("");
    setSaveStatus("saving");
  };

  const handleDeleteProject = () => {
    const shouldDelete = window.confirm(
      `Delete "${project.title || "Untitled Song"}"? This removes the current project from this browser.`,
    );

    if (!shouldDelete) {
      return;
    }

    clearSongProject();
    setProject(createEmptyProject());
    setError("");
    setRevisionType("");
    setSaveStatus("saving");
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

      const originalVersion: SongVersion = {
        id: 1,
        label: "Original",
        response: data.response,
      };

      setProject((currentProject) => {
        const isUntitled =
          !currentProject.title.trim() ||
          currentProject.title.trim().toLowerCase() === "untitled song";

        const generatedTitle = isUntitled
          ? extractGeneratedTitle(data.response)
          : "";

        return {
          ...currentProject,
          title: generatedTitle || currentProject.title || "Untitled Song",
          response: data.response,
          versions: [originalVersion],
          activeVersionId: originalVersion.id,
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
    if (!project.response || isLoading) {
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
          currentConcept: project.response,
          revisionInstruction: instruction,
        }),
      });

      const data = (await res.json()) as GenerateSongApiResponse;

      if (!res.ok || !data.success || !data.response) {
        setError(data.error ?? "Failed to revise song concept.");
        return;
      }

      setProject((currentProject) => {
        const nextVersionId =
          currentProject.versions.reduce(
            (highestId, version) => Math.max(highestId, version.id),
            0,
          ) + 1;

        const newVersion: SongVersion = {
          id: nextVersionId,
          label,
          response: data.response as string,
        };

        return {
          ...currentProject,
          response: data.response as string,
          versions: [...currentProject.versions, newVersion],
          activeVersionId: newVersion.id,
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

  const handleSelectVersion = (version: SongVersion) => {
    if (isLoading) {
      return;
    }

    setError("");

    setProject((currentProject) => ({
      ...currentProject,
      response: version.response,
      activeVersionId: version.id,
    }));
  };

  const songSections = project.response
    ? parseSongResponse(project.response)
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
            Back Home
          </Link>
        </div>
      </header>

      <section className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-3xl">
          <ProjectHeader
            title={project.title}
            createdAt={project.createdAt}
            updatedAt={project.updatedAt}
            versionCount={project.versions.length}
            saveStatus={saveStatus}
            onRename={handleProjectRename}
            onNewProject={handleNewProject}
            onDeleteProject={handleDeleteProject}
          />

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

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-red-400/25 bg-red-950/40 px-5 py-4 text-sm leading-6 text-red-200"
            >
              {error}
            </div>
          )}

          {project.response && (
            <section className="mt-8">
              <SongResultCards sections={songSections} />

              <VersionHistory
                versions={project.versions}
                activeVersionId={project.activeVersionId}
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

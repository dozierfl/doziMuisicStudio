"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  deleteSongProject,
  loadSongProjects,
  saveSongProject,
} from "./components/lib/projectStorage";
import type { SongProject } from "./types/songProject";
import { createEmptyCreativeAsset } from "./types/songProject";
import { createEmptyVoiceAsset } from "./types/voice";
import { createEmptyMusicAsset } from "./types/music";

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

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function Home() {
  const router = useRouter();
  const [projects, setProjects] = useState<SongProject[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    const loadTimer = window.setTimeout(() => {
      setProjects(loadSongProjects());
      setHasLoaded(true);
    }, 0);

    return () => {
      window.clearTimeout(loadTimer);
    };
  }, []);

  const handleNewProject = () => {
    const newProject = createEmptyProject();

    saveSongProject(newProject);

    router.push(`/create-song?id=${encodeURIComponent(
      newProject.id,
    )}`);
  };

  const handleOpenProject = (projectId: string) => {
    router.push(`/create-song?id=${encodeURIComponent(projectId)}`);
  };

  const handleDeleteProject = (project: SongProject) => {
    const shouldDelete = window.confirm(
      `Delete "${project.title || "Untitled Song"}"? This cannot be undone.`,
    );

    if (!shouldDelete) {
      return;
    }

    deleteSongProject(project.id);

    setProjects((currentProjects) =>
      currentProjects.filter(
        (currentProject) => currentProject.id !== project.id,
      ),
    );
  };

  if (!hasLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#202124] text-white">
        <div className="flex items-center gap-3 text-zinc-300">
          <span
            aria-hidden="true"
            className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-violet-400"
          />
          Loading Dozi projects...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#202124] text-white">
      <header className="border-b border-white/10 bg-[#292a2d]">
        <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-300">
            AI Music Production Workspace
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Dozi Music Studio
          </h1>

          <p className="mt-3 max-w-2xl text-zinc-400">
            Create, revise, and continue working on your song projects.
          </p>
        </div>
      </header>

      <section className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-300">
              Song projects
            </p>

            <h2 className="mt-2 text-3xl font-bold">Your creative workspace</h2>

            <p className="mt-3 text-zinc-400">
              One project represents one song and all of its creative versions.
            </p>
          </div>

          <button
            type="button"
            onClick={handleNewProject}
            className="w-fit rounded-2xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-500"
          >
            + New Song Project
          </button>
        </div>

        {projects.length === 0 ? (
          <section className="mt-10 rounded-3xl border border-dashed border-white/15 bg-[#292a2d] px-6 py-14 text-center sm:px-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-2xl text-violet-300">
              ♪
            </div>

            <h3 className="mt-5 text-2xl font-bold">
              Create your first song project
            </h3>

            <p className="mx-auto mt-3 max-w-xl leading-7 text-zinc-400">
              Start with an idea and let Dozi develop it into a structured song
              concept with revisions and version history.
            </p>

            <button
              type="button"
              onClick={handleNewProject}
              className="mt-7 rounded-2xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-500"
            >
              Create Song Project
            </button>
          </section>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col rounded-3xl border border-white/10 bg-[#292a2d] p-6 shadow-xl shadow-black/15"
              >
                <div className="flex-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
                    Song project
                  </p>

                  <h3 className="mt-3 break-words text-2xl font-bold">
                    {project.title || "Untitled Song"}
                  </h3>

                  <p className="mt-3 line-clamp-3 leading-6 text-zinc-400">
                    {project.songIdea || "No song idea has been entered yet."}
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-5">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-zinc-500">
                        Versions
                      </p>

                      <p className="mt-1 font-semibold text-zinc-200">
                        {project.concept.versions.length}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wide text-zinc-500">
                        Last saved
                      </p>

                      <p className="mt-1 text-sm text-zinc-300">
                        {formatDate(project.updatedAt)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenProject(project.id)}
                    className="flex-1 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
                  >
                    Open Project
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteProject(project)}
                    aria-label={`Delete ${project.title}`}
                    className="rounded-xl border border-red-400/30 px-4 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

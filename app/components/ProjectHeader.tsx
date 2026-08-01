"use client";

import { useState } from "react";

export type ProjectSaveStatus = "saving" | "saved";

interface ProjectHeaderProps {
  title: string;
  createdAt: string;
  updatedAt: string;
  versionCount: number;
  saveStatus: ProjectSaveStatus;
  onRename: (title: string) => void;
  onNewProject: () => void;
  onDeleteProject: () => void;
}

function formatProjectDate(value: string) {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function ProjectHeader({
  title,
  createdAt,
  updatedAt,
  versionCount,
  saveStatus,
  onRename,
  onNewProject,
  onDeleteProject,
}: ProjectHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");

  const beginEditing = () => {
    setDraftTitle(title);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setDraftTitle("");
    setIsEditing(false);
  };

  const saveTitle = () => {
    const cleanedTitle = draftTitle.trim();

    onRename(cleanedTitle || "Untitled Song");
    setIsEditing(false);
  };

  const handleTitleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      saveTitle();
    }

    if (event.key === "Escape") {
      cancelEditing();
    }
  };

  return (
    <section className="mb-8 rounded-3xl border border-white/10 bg-[#292a2d] p-6 shadow-xl shadow-black/20 sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-300">
            Current project
          </p>

          {isEditing ? (
            <div className="mt-3">
              <label htmlFor="projectTitle" className="sr-only">
                Project title
              </label>

              <input
                id="projectTitle"
                type="text"
                value={draftTitle}
                onChange={(event) => setDraftTitle(event.target.value)}
                onKeyDown={handleTitleKeyDown}
                autoFocus
                className="w-full rounded-xl border border-violet-400 bg-[#1b1c1f] px-4 py-3 text-2xl font-bold text-white outline-none ring-4 ring-violet-500/10"
              />

              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={saveTitle}
                  className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-500"
                >
                  Save Name
                </button>

                <button
                  type="button"
                  onClick={cancelEditing}
                  className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:bg-white/5 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
              <h1 className="min-w-0 break-words text-3xl font-bold text-white">
                {title || "Untitled Song"}
              </h1>

              <button
                type="button"
                onClick={beginEditing}
                className="w-fit rounded-xl border border-white/15 px-3 py-2 text-sm font-semibold text-zinc-300 transition hover:border-violet-400/50 hover:bg-violet-500/10 hover:text-white"
              >
                Rename
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onNewProject}
            className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-500"
          >
            + New Song Project
          </button>

          <button
            type="button"
            onClick={onDeleteProject}
            className="rounded-xl border border-red-400/30 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
          >
            Delete
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-5 border-t border-white/10 pt-6 sm:grid-cols-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Created
          </p>

          <p className="mt-1 text-sm text-zinc-300">
            {formatProjectDate(createdAt)}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Last saved
          </p>

          <p className="mt-1 text-sm text-zinc-300">
            {formatProjectDate(updatedAt)}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
            Versions
          </p>

          <p className="mt-1 text-sm text-zinc-300">{versionCount}</p>
        </div>
      </div>

      <div
        aria-live="polite"
        className={`mt-5 rounded-xl border px-4 py-3 text-sm ${
          saveStatus === "saving"
            ? "border-amber-400/15 bg-amber-500/5 text-amber-200"
            : "border-emerald-400/15 bg-emerald-500/5 text-emerald-200"
        }`}
      >
        {saveStatus === "saving" ? "Saving project..." : "✓ Project saved"}
      </div>
    </section>
  );
}

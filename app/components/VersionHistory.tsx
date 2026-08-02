"use client";

import type { CreativeAssetVersion } from "../types/songProject";

interface VersionHistoryProps {
  versions: CreativeAssetVersion[];
  activeVersionId: number | null;
  isLoading: boolean;
  onSelectVersion: (version: CreativeAssetVersion) => void;
}

export default function VersionHistory({
  versions,
  activeVersionId,
  isLoading,
  onSelectVersion,
}: VersionHistoryProps) {
  if (versions.length === 0) {
    return null;
  }

  return (
    <section className="mt-5 rounded-3xl border border-white/10 bg-[#292a2d] p-6 shadow-xl shadow-black/15 sm:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-300">
            Version history
          </p>

          <h3 className="mt-2 text-xl font-bold text-white">
            Review earlier ideas
          </h3>
        </div>

        <p className="text-sm text-zinc-400">
          {versions.length} {versions.length === 1 ? "version" : "versions"}
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {versions.map((version) => {
          const isActive = version.id === activeVersionId;

          return (
            <button
              key={version.id}
              type="button"
              onClick={() => onSelectVersion(version)}
              disabled={isLoading}
              aria-pressed={isActive}
              aria-label={`Version ${version.id} ${version.label}${
                isActive ? " Currently viewing" : ""
              }`}
              className={`rounded-2xl border px-5 py-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                isActive
                  ? "border-violet-400 bg-violet-500/15"
                  : "border-white/10 bg-[#1b1c1f] hover:border-violet-400/50 hover:bg-violet-500/10"
              }`}
            >
              <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
                Version {version.id}
              </span>

              <span className="mt-1 block font-semibold text-white">
                {version.label}
              </span>

              {isActive && (
                <span className="mt-2 block text-xs text-violet-200">
                  Currently viewing
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

"use client";

export type WorkspaceStudio = "concept" | "lyrics" | "chords" | "arrangement" | "voice" | "music";

interface WorkspaceTabsProps {
  activeStudio: WorkspaceStudio;
  conceptVersionCount: number;
  lyricsVersionCount: number;
  chordVersionCount: number;
  arrangementVersionCount: number;
  voiceVersionCount: number;
  musicVersionCount: number;
  disabled: boolean;
  onSelectStudio: (studio: WorkspaceStudio) => void;
}

export default function WorkspaceTabs({
  activeStudio,
  conceptVersionCount,
  lyricsVersionCount,
  chordVersionCount,
  arrangementVersionCount,
  voiceVersionCount,
  musicVersionCount,
  disabled,
  onSelectStudio,
}: WorkspaceTabsProps) {
  const tabs: Array<{
    id: WorkspaceStudio;
    label: string;
    versionCount: number;
  }> = [
    {
      id: "concept",
      label: "Concept Studio",
      versionCount: conceptVersionCount,
    },
    {
      id: "lyrics",
      label: "Lyrics Studio",
      versionCount: lyricsVersionCount,
    },
    {
      id: "chords",
      label: "Chord & Harmony Studio",
      versionCount: chordVersionCount,
    },
    {
      id: "arrangement",
      label: "Arrangement Studio",
      versionCount: arrangementVersionCount,
    },
    { id: "voice", label: "Voice Studio", versionCount: voiceVersionCount },
    { id: "music", label: "Music Studio", versionCount: musicVersionCount },
  ];

  return (
    <div
      role="tablist"
      aria-label="Project creative studios"
      className="mb-8 grid gap-3 rounded-2xl border border-white/10 bg-[#1b1c1f] p-2 md:grid-cols-3 lg:grid-cols-6"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeStudio;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={disabled}
            onClick={() => onSelectStudio(tab.id)}
            className={`rounded-xl px-5 py-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
              isActive
                ? "bg-violet-600 text-white shadow-lg shadow-violet-950/30"
                : "text-zinc-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span className="block font-semibold">{tab.label}</span>
            <span className="mt-1 block text-xs opacity-75">
              {tab.versionCount} {tab.versionCount === 1 ? "version" : "versions"}
            </span>
          </button>
        );
      })}
    </div>
  );
}

"use client";

interface SongInputCardProps {
  songIdea: string;
  isLoading: boolean;
  isRevising: boolean;
  onSongIdeaChange: (value: string) => void;
  onGenerate: () => void;
}

export default function SongInputCard({
  songIdea,
  isLoading,
  isRevising,
  onSongIdeaChange,
  onGenerate,
}: SongInputCardProps) {
  return (
    <section className="rounded-3xl border border-white/10 bg-[#292a2d] p-6 shadow-2xl shadow-black/25 sm:p-9">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-violet-300">
          Start creating
        </p>

        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Create a New Song
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-zinc-400">
          Describe your idea, story, emotion, genre, or production direction.
          Dozi will develop it into a complete song concept.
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
          onChange={(event) => onSongIdeaChange(event.target.value)}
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
          onClick={onGenerate}
          disabled={isLoading}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-2xl bg-violet-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-violet-950/30 transition-colors hover:bg-violet-500 focus:outline-none focus:ring-4 focus:ring-violet-500/30 disabled:cursor-not-allowed disabled:bg-violet-600/50 disabled:text-white/70"
        >
          {isLoading && !isRevising && (
            <span
              aria-hidden="true"
              className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"
            />
          )}

          {isLoading && !isRevising ? "Generating..." : "Generate Song Concept"}
        </button>
      </div>
    </section>
  );
}

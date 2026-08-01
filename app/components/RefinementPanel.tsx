"use client";

interface RefinementOption {
  label: string;
  instruction: string;
}

interface RefinementPanelProps {
  options: RefinementOption[];
  isLoading: boolean;
  revisionType: string;
  onRevision: (label: string, instruction: string) => void;
}

export default function RefinementPanel({
  options,
  isLoading,
  revisionType,
  onRevision,
}: RefinementPanelProps) {
  return (
    <section className="mt-8 rounded-3xl border border-white/10 bg-[#292a2d] p-6 shadow-xl shadow-black/15 sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-300">
        Refine this concept
      </p>

      <h3 className="mt-2 text-2xl font-bold text-white">
        What should Dozi improve?
      </h3>

      <p className="mt-2 text-sm leading-6 text-zinc-400">
        Choose one direction. Dozi will preserve the version currently being
        viewed and create a complete revised version.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const isCurrentRevision =
            isLoading && revisionType === option.instruction;

          return (
            <button
              key={option.label}
              type="button"
              onClick={() => onRevision(option.label, option.instruction)}
              disabled={isLoading}
              className="rounded-2xl border border-white/10 bg-[#1b1c1f] px-5 py-4 text-left transition hover:border-violet-400/50 hover:bg-violet-500/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="block font-semibold text-white">
                {isCurrentRevision ? "Revising..." : option.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

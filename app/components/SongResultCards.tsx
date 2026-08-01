export interface SongSection {
  heading: string;
  content: string;
}

interface SongResultCardsProps {
  sections: SongSection[];
}

function getSectionIcon(heading: string) {
  const normalizedHeading = heading.toLowerCase();

  if (normalizedHeading.includes("title")) return "♪";
  if (normalizedHeading.includes("genre")) return "G";
  if (normalizedHeading.includes("mood")) return "M";
  if (normalizedHeading.includes("tempo")) return "B";
  if (normalizedHeading.includes("theme")) return "T";
  if (normalizedHeading.includes("structure")) return "S";
  if (normalizedHeading.includes("concept")) return "C";

  if (
    normalizedHeading.includes("verse") ||
    normalizedHeading.includes("chorus") ||
    normalizedHeading.includes("bridge")
  ) {
    return "L";
  }

  if (normalizedHeading.includes("production")) return "P";
  if (normalizedHeading.includes("commercial")) return "★";

  return "D";
}

export default function SongResultCards({ sections }: SongResultCardsProps) {
  return (
    <>
      <header className="rounded-3xl border border-violet-400/20 bg-gradient-to-r from-violet-500/15 to-fuchsia-500/10 px-6 py-6 shadow-2xl shadow-black/20 sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-300">
          Dozi Song Architect
        </p>

        <h2 className="mt-2 text-2xl font-bold">
          Your AI-generated song concept is ready
        </h2>

        <p className="mt-2 text-sm text-zinc-400">
          Review each section of the creative direction below.
        </p>
      </header>

      <div className="mt-5 grid gap-5">
        {sections.map((section, index) => (
          <article
            key={`${section.heading}-${index}`}
            className="rounded-3xl border border-white/10 bg-[#292a2d] p-6 shadow-xl shadow-black/15 sm:p-8"
          >
            <div className="flex items-start gap-4">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-sm font-bold text-violet-300"
              >
                {getSectionIcon(section.heading)}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-bold text-white">
                  {section.heading}
                </h3>

                <div className="mt-3 whitespace-pre-wrap text-base leading-8 text-zinc-300">
                  {section.content}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

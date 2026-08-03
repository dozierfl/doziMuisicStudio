"use client";

import { useState } from "react";

import {
  ARRANGEMENT_REFINEMENTS,
  ARRANGEMENT_STYLES,
  formatArrangementStyle,
  type ArrangementStyle,
} from "../types/arrangement";
import type { CreativeAssetVersion } from "../types/songProject";
import { parseSongResponse } from "./lib/songParser";
import VersionHistory from "./VersionHistory";

interface ArrangementStudioProps {
  hasSong: boolean;
  content: string;
  versions: CreativeAssetVersion[];
  currentVersionId: number | null;
  isLoading: boolean;
  onGenerate: (style: ArrangementStyle, refinement?: string) => void;
  onSelectVersion: (version: CreativeAssetVersion) => void;
}

const PLAN_SECTIONS = new Set([
  "Intro", "Verse 1", "Pre-Chorus", "Chorus", "Verse 2", "Bridge", "Final Chorus", "Outro",
]);

function EnergyCurve({ content }: { content: string }) {
  const points = content
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*([^:]+):\s*(10|[1-9])\s*$/))
    .filter((match): match is RegExpMatchArray => Boolean(match))
    .map((match) => ({ label: match[1].trim(), value: Number(match[2]) }));

  if (!points.length) return <p className="whitespace-pre-wrap text-zinc-200">{content}</p>;

  return (
    <div className="flex h-44 items-end gap-2" aria-label="Arrangement energy curve">
      {points.map((point) => (
        <div key={point.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
          <span className="text-xs font-bold text-fuchsia-200">{point.value}</span>
          <div className="w-full rounded-t bg-gradient-to-t from-violet-700 to-fuchsia-400" style={{ height: `${point.value * 10}%` }} />
          <span className="max-w-full truncate text-[10px] text-zinc-400" title={point.label}>{point.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function ArrangementStudio({
  hasSong, content, versions, currentVersionId, isLoading, onGenerate, onSelectVersion,
}: ArrangementStudioProps) {
  const [style, setStyle] = useState<ArrangementStyle>("follow-concept");
  const sections = content ? parseSongResponse(content) : [];

  return (
    <section aria-labelledby="arrangement-studio-heading">
      <header className="rounded-3xl border border-fuchsia-400/20 bg-gradient-to-r from-violet-500/15 to-fuchsia-500/10 px-6 py-6 shadow-2xl shadow-black/20 sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-fuchsia-300">Dozi Arrangement Studio</p>
        <h2 id="arrangement-studio-heading" className="mt-2 text-2xl font-bold">Turn the song into a production blueprint</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">Plan section timing, instrumentation, dynamics, producer reasoning, and mix preparation before a note is recorded.</p>

        <label className="mt-5 block text-sm font-semibold text-zinc-200">
          Production direction
          <select value={style} onChange={(event) => setStyle(event.target.value as ArrangementStyle)} disabled={isLoading} className="mt-2 block w-full rounded-xl border border-white/15 bg-[#1b1c1f] px-4 py-3 text-white outline-none focus:border-fuchsia-400">
            {ARRANGEMENT_STYLES.map((option) => <option key={option} value={option}>{formatArrangementStyle(option)}</option>)}
          </select>
        </label>

        <button type="button" onClick={() => onGenerate(style)} disabled={!hasSong || isLoading} className="mt-6 rounded-xl bg-fuchsia-700 px-5 py-3 font-semibold transition hover:bg-fuchsia-600 disabled:cursor-not-allowed disabled:opacity-50">
          {isLoading ? "Producing Arrangement..." : versions.length ? "Generate New Arrangement" : "Generate Arrangement"}
        </button>
        {!hasSong && <p className="mt-3 text-sm text-fuchsia-200">Complete the concept, lyrics, and chords before arranging the production.</p>}
      </header>

      {content && (
        <>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {sections.map((section, index) => (
              <article key={`${section.heading}-${index}`} className={`rounded-3xl border border-white/10 bg-[#292a2d] p-6 shadow-xl ${PLAN_SECTIONS.has(section.heading) ? "border-l-4 border-l-fuchsia-500" : "sm:col-span-2"}`}>
                <h3 className="text-lg font-bold text-fuchsia-200">{section.heading}</h3>
                <div className="mt-4 text-sm leading-7 text-zinc-200">
                  {section.heading === "Energy Curve" ? <EnergyCurve content={section.content} /> : <p className="whitespace-pre-wrap">{section.content}</p>}
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 rounded-3xl border border-white/10 bg-[#292a2d] p-6">
            <h3 className="text-lg font-bold">Arrangement Refinement</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {ARRANGEMENT_REFINEMENTS.map((refinement) => (
                <button key={refinement} type="button" disabled={isLoading} onClick={() => onGenerate(style, refinement)} className="rounded-full border border-fuchsia-400/30 px-4 py-2 text-sm text-fuchsia-100 transition hover:bg-fuchsia-500/15 disabled:opacity-50">{refinement}</button>
              ))}
            </div>
          </div>

          <VersionHistory versions={versions} activeVersionId={currentVersionId} isLoading={isLoading} onSelectVersion={onSelectVersion} />
        </>
      )}
    </section>
  );
}

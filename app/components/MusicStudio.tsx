"use client";

import { useEffect, useRef, useState } from "react";
import { getCurrentMusicVersion, type MusicAsset, type MusicGenerationMode, type MusicVersion } from "../types/music";
import type { GeneratedMusicTrack, MusicProviderSummary, MusicTask, MusicTaskStatus } from "../lib/music/types";

interface MusicStudioProps {
  title: string;
  lyrics: string;
  arrangement: string;
  asset: MusicAsset;
  onComplete: (mode: MusicGenerationMode, taskId: string, style: string, tracks: GeneratedMusicTrack[]) => void;
  onSelect: (version: MusicVersion) => void;
  onUpdate: (version: MusicVersion) => void;
  onDelete: (version: MusicVersion) => void;
}

export default function MusicStudio({ title, lyrics, arrangement, asset, onComplete, onSelect, onUpdate, onDelete }: MusicStudioProps) {
  const [providers, setProviders] = useState<MusicProviderSummary[]>([]);
  const [mode, setMode] = useState<MusicGenerationMode>("generate");
  const [style, setStyle] = useState(() => arrangement.slice(0, 900));
  const [negativeTags, setNegativeTags] = useState("");
  const [vocalGender, setVocalGender] = useState<"" | "m" | "f">("");
  const [instrumental, setInstrumental] = useState(false);
  const [sourceAudioDataUrl, setSourceAudioDataUrl] = useState("");
  const [sourceFileName, setSourceFileName] = useState("");
  const [task, setTask] = useState<MusicTask | null>(null);
  const [error, setError] = useState("");
  const pollingRef = useRef<number | null>(null);
  const currentVersion = getCurrentMusicVersion(asset);
  const provider = providers.find((candidate) => candidate.id === "kie");

  useEffect(() => {
    fetch("/api/music/providers").then((response) => response.json()).then((data: { providers?: MusicProviderSummary[] }) => setProviders(data.providers ?? [])).catch(() => setError("Music providers could not be loaded."));
    return () => { if (pollingRef.current) window.clearTimeout(pollingRef.current); };
  }, []);

  const poll = async (pendingTask: MusicTask, generationMode: MusicGenerationMode, submittedStyle: string) => {
    try {
      const response = await fetch(`/api/music/status?providerId=${encodeURIComponent(pendingTask.providerId)}&taskId=${encodeURIComponent(pendingTask.taskId)}`);
      const data = await response.json() as { task?: MusicTaskStatus; error?: string };
      if (!response.ok || !data.task) throw new Error(data.error ?? "Could not check generation status.");
      setTask(data.task);
      if (data.task.status === "complete" && data.task.tracks?.length) {
        onComplete(generationMode, data.task.taskId, submittedStyle, data.task.tracks);
        return;
      }
      if (data.task.status === "failed") throw new Error(data.task.error ?? "Kie.ai could not generate this song.");
      pollingRef.current = window.setTimeout(() => void poll(pendingTask, generationMode, submittedStyle), 5000);
    } catch (pollError) {
      setError(pollError instanceof Error ? pollError.message : "Could not check generation status.");
      setTask(null);
    }
  };

  const submit = async () => {
    setError("");
    const payload = { providerId: "kie", title, lyrics, style, instrumental, model: "V6", negativeTags: negativeTags || undefined, vocalGender: vocalGender || undefined, sourceAudioDataUrl: sourceAudioDataUrl || undefined, sourceFileName: sourceFileName || undefined };
    try {
      const response = await fetch(mode === "cover" ? "/api/music/cover" : "/api/music/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json() as { task?: MusicTask; error?: string };
      if (!response.ok || !data.task) throw new Error(data.error ?? "Kie.ai could not start generation.");
      setTask(data.task);
      await poll(data.task, mode, style);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Kie.ai could not start generation.");
      setTask(null);
    }
  };

  const isWorking = task?.status === "queued" || task?.status === "processing";
  const canSubmit = Boolean(provider?.configured && title.trim() && lyrics.trim() && style.trim() && (mode === "generate" || sourceAudioDataUrl));

  return <section aria-labelledby="music-studio-heading">
    <header className="rounded-3xl border border-fuchsia-400/20 bg-gradient-to-r from-fuchsia-500/15 to-violet-500/10 p-6 sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-fuchsia-300">Dozi Music Studio · Kie.ai</p>
      <h2 id="music-studio-heading" className="mt-2 text-2xl font-bold">Generate a song or reimagine a cover</h2>
      <p className="mt-2 text-sm leading-6 text-zinc-400">Send Dozi&apos;s lyrics and production direction to Kie.ai, or upload reference audio and reshape it as a cover.</p>
      {!provider?.configured && <p className="mt-4 rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">Add <code>KIE_API_KEY</code> to <code>.env.local</code>, then restart Dozi to enable generation.</p>}
    </header>

    <section className="mt-5 rounded-3xl border border-white/10 bg-[#292a2d] p-6 sm:p-8">
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#1b1c1f] p-1">
        {(["generate", "cover"] as const).map((option) => <button key={option} type="button" aria-pressed={mode === option} onClick={() => setMode(option)} className={`rounded-lg px-4 py-3 text-sm font-semibold ${mode === option ? "bg-fuchsia-700 text-white" : "text-zinc-400"}`}>{option === "generate" ? "Generate Original" : "Create Cover"}</button>)}
      </div>
      <label className="mt-6 block text-sm font-semibold">Production style<textarea aria-label="Production style" value={style} onChange={(event) => setStyle(event.target.value)} rows={7} maxLength={1000} placeholder="Soulful R&B, warm Rhodes, live drums, intimate verses, huge harmony chorus..." className="mt-2 w-full rounded-xl border border-white/15 bg-[#1b1c1f] px-4 py-3 text-sm leading-6" /></label>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">Avoid<input aria-label="Avoid styles" value={negativeTags} onChange={(event) => setNegativeTags(event.target.value)} placeholder="harsh synths, trap hats" className="mt-2 w-full rounded-xl border border-white/15 bg-[#1b1c1f] px-4 py-3" /></label>
        <label className="text-sm font-semibold">Vocal direction<select aria-label="Vocal direction" value={vocalGender} onChange={(event) => setVocalGender(event.target.value as "" | "m" | "f")} disabled={instrumental} className="mt-2 w-full rounded-xl border border-white/15 bg-[#1b1c1f] px-4 py-3"><option value="">Let Kie decide</option><option value="m">Male</option><option value="f">Female</option></select></label>
      </div>
      <label className="mt-5 flex items-center gap-3 text-sm"><input type="checkbox" checked={instrumental} onChange={(event) => setInstrumental(event.target.checked)} className="h-4 w-4 accent-fuchsia-500" />Generate instrumental only</label>
      {mode === "cover" && <label className="mt-5 block text-sm font-semibold">Reference song audio<input aria-label="Reference song audio" type="file" accept="audio/*" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 25 * 1024 * 1024) { setError("Reference audio must be 25 MB or smaller in this version."); return; } const reader = new FileReader(); reader.onload = () => { setSourceAudioDataUrl(String(reader.result)); setSourceFileName(file.name); }; reader.readAsDataURL(file); }} className="mt-2 block w-full rounded-xl border border-white/15 bg-[#1b1c1f] px-4 py-3 text-sm" /><span className="mt-2 block text-xs font-normal text-zinc-400">Use audio you own or have permission to transform. Kie retains the core melody while applying the new style.</span></label>}
      <button type="button" disabled={!canSubmit || isWorking} onClick={submit} className="mt-7 rounded-xl bg-fuchsia-700 px-5 py-3 font-semibold hover:bg-fuchsia-600 disabled:opacity-50">{isWorking ? "Kie.ai is producing..." : mode === "cover" ? "Generate Cover" : "Generate Song"}</button>
      {task && <p className="mt-3 text-sm text-fuchsia-200">Task {task.taskId.slice(0, 12)}… · {task.status}. You can keep this tab open while Dozi checks progress.</p>}
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/25 bg-red-950/40 px-4 py-3 text-sm text-red-200">{error}</p>}
    </section>

    {currentVersion && <section className="mt-5 rounded-3xl border border-white/10 bg-[#292a2d] p-6 sm:p-8"><h3 className="text-xl font-bold">Generated Track</h3><p className="mt-1 text-sm text-zinc-400">{currentVersion.title} · {currentVersion.mode} · {currentVersion.providerId}</p><audio key={currentVersion.id} controls className="mt-5 w-full" src={currentVersion.streamAudioUrl ?? currentVersion.audioUrl} /><a href={currentVersion.audioUrl} download className="mt-4 inline-block rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black">Download audio</a><p className="mt-3 text-xs text-amber-200">Download finished tracks promptly; provider-hosted files are temporary.</p></section>}

    {asset.versions.length > 0 && <section className="mt-5 rounded-3xl border border-white/10 bg-[#292a2d] p-6 sm:p-8"><h3 className="text-xl font-bold">Song Versions</h3><div className="mt-4 grid gap-3 sm:grid-cols-2">{asset.versions.map((version) => <article key={version.id} className={`rounded-2xl border p-4 ${version.id === asset.currentVersionId ? "border-fuchsia-400 bg-fuchsia-500/10" : "border-white/10"}`}><button type="button" onClick={() => onSelect(version)} className="w-full text-left"><span className="text-xs uppercase text-fuchsia-300">Version {version.id} · {version.mode}</span><span className="mt-1 block font-bold">{version.favorite ? "★ " : ""}{version.label}</span></button><div className="mt-3 flex gap-3 text-xs"><button type="button" onClick={() => onUpdate({ ...version, favorite: !version.favorite })}>{version.favorite ? "Unfavorite" : "Favorite"}</button><button type="button" onClick={() => onDelete(version)} className="text-red-300">Delete</button></div></article>)}</div></section>}
  </section>;
}

"use client";

import { useEffect, useState } from "react";
import { DEFAULT_VOCAL_SETTINGS, getCurrentVoiceVersion, type VocalSection, type VocalSettings, type VoiceAsset, type VoiceProfile, type VoiceVersion } from "../types/voice";
import type { VocalComposition } from "../types/vocalComposition";

interface VoiceStudioProps {
  hasLyrics: boolean;
  hasArrangement: boolean;
  lyrics: string;
  chords: string;
  arrangement: string;
  asset: VoiceAsset;
  isLoading: boolean;
  onGenerate: (voice: VoiceProfile, section: VocalSection, settings: VocalSettings, sourceAudioDataUrl?: string) => void;
  onSelect: (version: VoiceVersion) => void;
  onUpdate: (version: VoiceVersion) => void;
  onDelete: (version: VoiceVersion) => void;
}

const CONTROL_LABELS: Array<[keyof VocalSettings, string]> = [
  ["expression", "Expression"], ["emotion", "Emotion"], ["aggressiveness", "Aggressiveness"],
  ["breathiness", "Breathiness"], ["pitchStability", "Pitch Stability"], ["vibrato", "Vibrato"],
  ["timing", "Timing"], ["dynamics", "Dynamics"], ["pronunciation", "Pronunciation"],
];

function download(url: string, fileName: string) {
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = fileName; anchor.click();
}

export default function VoiceStudio({ hasLyrics, hasArrangement, lyrics, chords, arrangement, asset, isLoading, onGenerate, onSelect, onUpdate, onDelete }: VoiceStudioProps) {
  const [voices, setVoices] = useState<VoiceProfile[]>([]);
  const [selectedVoiceId, setSelectedVoiceId] = useState("");
  const [section, setSection] = useState<VocalSection>("full-song");
  const [settings, setSettings] = useState<VocalSettings>(DEFAULT_VOCAL_SETTINGS);
  const [libraryError, setLibraryError] = useState("");
  const [sourceAudioDataUrl, setSourceAudioDataUrl] = useState("");
  const [composition, setComposition] = useState<VocalComposition | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const currentVersion = getCurrentVoiceVersion(asset);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/voice/list").then((response) => response.json()).then((data: { voices?: VoiceProfile[] }) => {
      if (cancelled) return;
      const loaded = data.voices ?? []; setVoices(loaded); setSelectedVoiceId((current) => current || loaded[0]?.id || "");
    }).catch(() => { if (!cancelled) setLibraryError("Voice library could not be loaded."); });
    return () => { cancelled = true; };
  }, []);

  const selectedVoice = voices.find((voice) => voice.id === selectedVoiceId);
  const needsGuideVocal = selectedVoice?.providerId === "kits";
  const canGenerate = Boolean(hasLyrics && hasArrangement && selectedVoice && (!needsGuideVocal || sourceAudioDataUrl));

  const createVocalComposition = async () => {
    setLibraryError(""); setIsComposing(true);
    try {
      const response = await fetch("/api/vocal-composition/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lyrics, chords, arrangement }) });
      const data = await response.json() as { success?: boolean; error?: string; composition?: VocalComposition };
      if (!response.ok || !data.composition) throw new Error(data.error ?? "Vocal composition failed.");
      setComposition(data.composition);
    } catch (error) { setLibraryError(error instanceof Error ? error.message : "Vocal composition failed."); }
    finally { setIsComposing(false); }
  };

  return (
    <section aria-labelledby="voice-studio-heading">
      <header className="rounded-3xl border border-cyan-400/20 bg-gradient-to-r from-cyan-500/15 to-blue-500/10 p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">Dozi Voice Studio</p>
        <h2 id="voice-studio-heading" className="mt-2 text-2xl font-bold">Shape the vocal performance</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-400">Choose a voice, direct its performance, generate individual sections, and compare takes.</p>
        <div className="mt-4 rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-100"><strong>Demo provider:</strong> Generated audio is a short synthesized preview, not a production AI singer. The provider interface is ready for a licensed vocal service.</div>
      </header>

      <section className="mt-5 rounded-3xl border border-white/10 bg-[#292a2d] p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">Vocal Composition Engine</p>
        <h3 className="mt-2 text-xl font-bold">Compose lead, harmony, and background parts</h3>
        <p className="mt-2 text-sm leading-6 text-zinc-400">Dozi aligns lyric syllables to chord-aware notes and timing, then creates chorus harmonies and background-vocal entrances.</p>
        <button type="button" onClick={createVocalComposition} disabled={!hasLyrics || !hasArrangement || !chords || isComposing} className="mt-5 rounded-xl bg-violet-700 px-5 py-3 font-semibold hover:bg-violet-600 disabled:opacity-50">{isComposing ? "Composing Vocal Parts..." : composition ? "Regenerate Vocal Composition" : "Generate Vocal Composition"}</button>
        {composition && <div className="mt-6">
          <div className="flex flex-wrap gap-2 text-xs text-zinc-300"><span className="rounded-full bg-white/5 px-3 py-1">{composition.key}</span><span className="rounded-full bg-white/5 px-3 py-1">{composition.tempo} BPM</span><span className="rounded-full bg-white/5 px-3 py-1">{composition.totalBeats} beats</span></div>
          <audio aria-label="Vocal composition guide" controls className="mt-4 w-full" src={composition.guideAudioDataUrl} />
          <p className="mt-2 text-xs text-amber-200">Pitch-and-timing guide only; natural words and your cloned timbre are rendered by the selected singing provider.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">{composition.parts.map((part) => <article key={part.id} className="rounded-2xl border border-white/10 bg-[#1b1c1f] p-4"><h4 className="font-bold text-cyan-100">{part.name}</h4><p className="mt-1 text-xs text-zinc-400">{part.notes.length} notes</p><div className="mt-3 max-h-32 overflow-auto font-mono text-xs leading-6 text-zinc-300">{part.notes.slice(0, 20).map((note) => <span key={note.id} className="mr-2 inline-block"><span className="text-white">{note.lyric}</span>/{note.noteName}/{note.durationBeats}</span>)}</div></article>)}</div>
        </div>}
      </section>

      <section className="mt-5 rounded-3xl border border-white/10 bg-[#292a2d] p-6 sm:p-8">
        <h3 className="text-xl font-bold">Voice Selection</h3>
        {libraryError && <p role="alert" className="mt-3 text-red-300">{libraryError}</p>}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {voices.map((voice) => {
            const selected = voice.id === selectedVoiceId;
            return <button key={voice.id} type="button" aria-pressed={selected} onClick={() => setSelectedVoiceId(voice.id)} className={`rounded-2xl border p-4 text-left ${selected ? "border-cyan-400 bg-cyan-500/15" : "border-white/10 bg-[#1b1c1f] hover:border-cyan-400/50"}`}>
              <span className="font-bold text-white">{voice.name}</span><span className="mt-1 block text-xs text-cyan-200">{voice.vocalRange} · {voice.genre.join(" / ")}</span>
              <span className="mt-2 block text-xs leading-5 text-zinc-400">{voice.notes}</span>
              <span className="mt-2 block text-[11px] text-zinc-500">Energy {voice.energy} · Brightness {voice.brightness} · Warmth {voice.warmth}</span>
            </button>;
          })}
        </div>
      </section>

      <section className="mt-5 rounded-3xl border border-white/10 bg-[#292a2d] p-6 sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-semibold">Generate section<select aria-label="Generate section" value={section} onChange={(event) => setSection(event.target.value as VocalSection)} className="mt-2 block w-full rounded-xl border border-white/15 bg-[#1b1c1f] px-4 py-3"><option value="full-song">Full Song</option><option value="verse">Verse</option><option value="chorus">Chorus</option><option value="bridge">Bridge</option><option value="outro">Outro</option></select></label>
          <div><p className="text-sm font-semibold">Vocal style</p><p className="mt-2 rounded-xl bg-[#1b1c1f] px-4 py-3 text-sm text-zinc-300">{selectedVoice ? `${selectedVoice.genre.join(" / ")} · ${selectedVoice.vocalRange}` : "Select a voice"}</p></div>
        </div>
        <h3 className="mt-7 text-lg font-bold">Performance Controls</h3>
        <div className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {CONTROL_LABELS.map(([key, label]) => <label key={key} className="text-sm text-zinc-300"><span className="flex justify-between"><span>{label}</span><span>{settings[key]}</span></span><input aria-label={label} type="range" min="0" max="100" value={settings[key]} onChange={(event) => setSettings((current) => ({ ...current, [key]: Number(event.target.value) }))} className="mt-2 w-full accent-cyan-500" /></label>)}
        </div>
        {needsGuideVocal && <label className="mt-7 block text-sm font-semibold">Guide vocal audio (WAV, MP3, or FLAC)<input aria-label="Guide vocal audio" type="file" accept="audio/wav,audio/mpeg,audio/flac" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return setSourceAudioDataUrl(""); const reader = new FileReader(); reader.onload = () => setSourceAudioDataUrl(String(reader.result)); reader.readAsDataURL(file); }} className="mt-2 block w-full rounded-xl border border-white/15 bg-[#1b1c1f] px-4 py-3 text-sm" /><span className="mt-2 block text-xs font-normal text-zinc-400">Kits converts an existing vocal performance; it does not generate singing directly from lyrics.</span></label>}
        <button type="button" disabled={!canGenerate || isLoading} onClick={() => selectedVoice && onGenerate(selectedVoice, section, settings, sourceAudioDataUrl || undefined)} className="mt-7 rounded-xl bg-cyan-700 px-5 py-3 font-semibold hover:bg-cyan-600 disabled:opacity-50">{isLoading ? "Generating Vocal..." : "Generate Vocal"}</button>
        {(!hasLyrics || !hasArrangement) && <p className="mt-3 text-sm text-cyan-200">Complete lyrics and an arrangement before generating vocals.</p>}
      </section>

      {currentVersion && <section className="mt-5 rounded-3xl border border-white/10 bg-[#292a2d] p-6 sm:p-8">
        <h3 className="text-xl font-bold">Preview Player</h3><p className="mt-1 text-sm text-zinc-400">{currentVersion.voiceName} · {currentVersion.section} · {currentVersion.providerId}</p>
        <audio key={currentVersion.id} controls loop className="mt-5 w-full" src={currentVersion.audioDataUrl}>Your browser does not support audio playback.</audio>
        <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={() => download(currentVersion.audioDataUrl, currentVersion.fileName)} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black">Export WAV</button><button type="button" disabled title="Connect a production provider for MP3 export" className="rounded-xl border border-white/15 px-4 py-2 text-sm text-zinc-500">Export MP3</button><button type="button" onClick={() => download(`data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(currentVersion, null, 2))}`, currentVersion.fileName.replace(/\.wav$/, ".json"))} className="rounded-xl border border-white/15 px-4 py-2 text-sm">Export Metadata</button></div>
      </section>}

      {asset.versions.length > 0 && <section className="mt-5 rounded-3xl border border-white/10 bg-[#292a2d] p-6 sm:p-8"><h3 className="text-xl font-bold">Voice Versions</h3><div className="mt-4 grid gap-3 sm:grid-cols-2">{asset.versions.map((version) => <article key={version.id} className={`rounded-2xl border p-4 ${version.id === asset.currentVersionId ? "border-cyan-400 bg-cyan-500/10" : "border-white/10"}`}><button type="button" onClick={() => onSelect(version)} className="w-full text-left"><span className="text-xs uppercase text-cyan-300">Version {version.id} · {version.section}</span><span className="mt-1 block font-bold">{version.favorite ? "★ " : ""}{version.label}</span></button><div className="mt-3 flex gap-2"><button type="button" onClick={() => { const label = window.prompt("Rename this vocal version", version.label)?.trim(); if (label) onUpdate({ ...version, label }); }} className="text-xs text-zinc-300">Rename</button><button type="button" onClick={() => onUpdate({ ...version, favorite: !version.favorite })} className="text-xs text-zinc-300">{version.favorite ? "Unfavorite" : "Favorite"}</button><button type="button" onClick={() => onDelete(version)} className="text-xs text-red-300">Delete</button></div></article>)}</div></section>}
    </section>
  );
}

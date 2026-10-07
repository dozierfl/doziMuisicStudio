export type MusicGenerationMode = "generate" | "cover";

export interface MusicVersion {
  id: number;
  taskId: string;
  providerId: string;
  mode: MusicGenerationMode;
  label: string;
  title: string;
  audioUrl: string;
  streamAudioUrl?: string;
  imageUrl?: string;
  durationSeconds?: number;
  model?: string;
  style: string;
  createdAt: string;
  favorite: boolean;
}

export interface MusicAsset {
  currentVersionId: number | null;
  versions: MusicVersion[];
}

export function createEmptyMusicAsset(): MusicAsset {
  return { currentVersionId: null, versions: [] };
}

export function getCurrentMusicVersion(asset: MusicAsset) {
  return asset.versions.find((version) => version.id === asset.currentVersionId) ?? null;
}

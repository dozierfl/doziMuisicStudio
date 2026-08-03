export type VocalSection = "full-song" | "verse" | "chorus" | "bridge" | "outro";

export interface VoiceProfile {
  id: string;
  providerId: string;
  name: string;
  gender: string;
  genre: string[];
  vocalRange: string;
  energy: number;
  brightness: number;
  warmth: number;
  notes: string;
  previewAvailable: boolean;
}

export interface VocalSettings {
  expression: number;
  emotion: number;
  aggressiveness: number;
  breathiness: number;
  pitchStability: number;
  vibrato: number;
  timing: number;
  dynamics: number;
  pronunciation: number;
}

export interface VoiceVersion {
  id: number;
  label: string;
  voiceId: string;
  voiceName: string;
  providerId: string;
  section: VocalSection;
  settings: VocalSettings;
  audioDataUrl: string;
  mimeType: string;
  fileName: string;
  durationSeconds: number;
  favorite: boolean;
  createdAt: string;
}

export interface VoiceAsset {
  currentVersionId: number | null;
  versions: VoiceVersion[];
}

export const DEFAULT_VOCAL_SETTINGS: VocalSettings = {
  expression: 65,
  emotion: 70,
  aggressiveness: 25,
  breathiness: 35,
  pitchStability: 70,
  vibrato: 45,
  timing: 60,
  dynamics: 65,
  pronunciation: 75,
};

export function createEmptyVoiceAsset(): VoiceAsset {
  return { currentVersionId: null, versions: [] };
}

export function getCurrentVoiceVersion(asset: VoiceAsset) {
  return asset.versions.find((version) => version.id === asset.currentVersionId) ?? null;
}

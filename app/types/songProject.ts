import type { MusicAsset } from "./music";
import type { VoiceAsset } from "./voice";

export interface CreativeAssetVersion {
  id: number;
  label: string;
  content: string;
}

export interface VersionedCreativeAsset {
  currentVersionId: number | null;
  versions: CreativeAssetVersion[];
}

export interface SongProject {
  id: string;
  title: string;
  songIdea: string;
  concept: VersionedCreativeAsset;
  lyrics: VersionedCreativeAsset;
  chords: VersionedCreativeAsset;
  arrangement: VersionedCreativeAsset;
  voice: VoiceAsset;
  music: MusicAsset;
  createdAt: string;
  updatedAt: string;
}

export function createEmptyCreativeAsset(): VersionedCreativeAsset {
  return {
    currentVersionId: null,
    versions: [],
  };
}

export function getCurrentVersion(
  asset: VersionedCreativeAsset,
): CreativeAssetVersion | null {
  return (
    asset.versions.find(
      (version) => version.id === asset.currentVersionId,
    ) ?? null
  );
}

export function getCurrentAssetContent(asset: VersionedCreativeAsset) {
  return getCurrentVersion(asset)?.content ?? "";
}

export function getNextVersionId(asset: VersionedCreativeAsset) {
  return (
    asset.versions.reduce(
      (highestId, version) => Math.max(highestId, version.id),
      0,
    ) + 1
  );
}

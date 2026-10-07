export type MusicCapability = "generate" | "cover";

export interface MusicProviderSummary {
  id: string;
  name: string;
  configured: boolean;
  capabilities: MusicCapability[];
}

export interface SongGenerationRequest {
  title: string;
  lyrics: string;
  style: string;
  instrumental: boolean;
  model?: string;
  negativeTags?: string;
  vocalGender?: "m" | "f";
}

export interface SongCoverRequest extends SongGenerationRequest {
  sourceAudioDataUrl?: string;
  sourceAudioUrl?: string;
  sourceFileName?: string;
}

export interface MusicTask {
  taskId: string;
  providerId: string;
  status: "queued" | "processing" | "complete" | "failed";
}

export interface GeneratedMusicTrack {
  id: string;
  title: string;
  audioUrl: string;
  streamAudioUrl?: string;
  imageUrl?: string;
  durationSeconds?: number;
  model?: string;
  style?: string;
}

export interface MusicTaskStatus extends MusicTask {
  tracks?: GeneratedMusicTrack[];
  error?: string;
}

export interface MusicProvider {
  readonly id: string;
  readonly name: string;
  readonly configured: boolean;
  readonly capabilities: readonly MusicCapability[];
  generateSong(request: SongGenerationRequest): Promise<MusicTask>;
  coverSong(request: SongCoverRequest): Promise<MusicTask>;
  getTaskStatus(taskId: string): Promise<MusicTaskStatus>;
}

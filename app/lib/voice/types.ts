import type { VocalSection, VocalSettings, VoiceProfile } from "../../types/voice";

export interface VoiceGenerationRequest {
  voiceId: string;
  lyrics: string;
  arrangement: string;
  section: VocalSection;
  settings: VocalSettings;
  sourceAudioDataUrl?: string;
}

export interface GeneratedVoiceAudio {
  audioBase64: string;
  mimeType: string;
  fileName: string;
  durationSeconds: number;
  providerId: string;
  jobId?: string;
}

export interface VoiceGenerationStatus {
  jobId: string;
  status: "running" | "success" | "error" | "cancelled";
  audio?: GeneratedVoiceAudio;
  error?: string;
}

export interface VoiceProvider {
  id: string;
  name: string;
  isDemo: boolean;
  listVoices(): Promise<VoiceProfile[]>;
  generateVocals(request: VoiceGenerationRequest): Promise<GeneratedVoiceAudio>;
  previewVoice(voiceId: string): Promise<GeneratedVoiceAudio>;
  getGenerationStatus(jobId: string): Promise<VoiceGenerationStatus>;
  regenerateSection(request: VoiceGenerationRequest): Promise<GeneratedVoiceAudio>;
  exportAudio(audio: GeneratedVoiceAudio, format: "wav" | "mp3"): Promise<GeneratedVoiceAudio>;
}

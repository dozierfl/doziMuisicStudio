import type { VoiceProfile } from "../../types/voice";
import type { GeneratedVoiceAudio, VoiceGenerationRequest, VoiceGenerationStatus, VoiceProvider } from "./types";

const KITS_API_URL = "https://arpeggi.io/api/kits/v1";

interface KitsJob {
  id: number | string;
  status: "running" | "success" | "error" | "cancelled";
  outputFileUrl?: string | null;
  lossyOutputFileUrl?: string | null;
}

function parseDataUrl(value: string) {
  const match = value.match(/^data:([^;,]+);base64,(.+)$/);
  if (!match) throw new Error("Kits requires a base64 guide-vocal audio file.");
  return { mimeType: match[1], bytes: Buffer.from(match[2], "base64") };
}

export class KitsProvider implements VoiceProvider {
  readonly id = "kits";
  readonly name = "Kits.AI";
  readonly isDemo = false;

  constructor(private readonly apiKey: string) {}

  private async request(path: string, init?: RequestInit) {
    const response = await fetch(`${KITS_API_URL}${path}`, { ...init, headers: { Authorization: `Bearer ${this.apiKey}`, ...init?.headers } });
    if (!response.ok) throw new Error(`Kits API request failed (${response.status}).`);
    return response;
  }

  async listVoices(): Promise<VoiceProfile[]> {
    const response = await this.request("/voice-models");
    const payload = await response.json() as { data?: Array<Record<string, unknown>> } | Array<Record<string, unknown>>;
    const models = Array.isArray(payload) ? payload : payload.data ?? [];
    return models.map((model) => ({
      id: String(model.id), providerId: this.id, name: String(model.name ?? `Kits Voice ${model.id}`),
      gender: String(model.gender ?? "Unspecified"), genre: Array.isArray(model.genres) ? model.genres.map(String) : ["AI Voice"],
      vocalRange: String(model.vocalRange ?? "Provider-defined"), energy: 5, brightness: 5, warmth: 5,
      notes: String(model.description ?? "Kits voice-conversion model."), previewAvailable: false,
    }));
  }

  async generateVocals(request: VoiceGenerationRequest): Promise<GeneratedVoiceAudio> {
    if (!request.sourceAudioDataUrl) throw new Error("Upload a guide vocal before using Kits.AI voice conversion.");
    const source = parseDataUrl(request.sourceAudioDataUrl);
    const form = new FormData();
    form.set("voiceModelId", request.voiceId);
    form.set("soundFile", new Blob([source.bytes], { type: source.mimeType }), `guide-vocal.${source.mimeType.includes("mpeg") ? "mp3" : "wav"}`);
    form.set("conversionStrength", String(request.settings.pronunciation / 100));
    form.set("modelVolumeMix", String(request.settings.dynamics / 100));
    const response = await this.request("/voice-conversions", { method: "POST", body: form });
    const job = await response.json() as KitsJob;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const status = await this.getGenerationStatus(String(job.id));
      if (status.status === "success" && status.audio) return status.audio;
      if (status.status === "error" || status.status === "cancelled") throw new Error(status.error ?? `Kits job ${status.status}.`);
      await new Promise((resolve) => setTimeout(resolve, 2_000));
    }
    throw new Error("Kits generation is still processing. Try again shortly.");
  }

  async getGenerationStatus(jobId: string): Promise<VoiceGenerationStatus> {
    const response = await this.request(`/voice-conversions/${encodeURIComponent(jobId)}`);
    const job = await response.json() as KitsJob;
    const outputUrl = job.outputFileUrl ?? job.lossyOutputFileUrl;
    if (job.status !== "success" || !outputUrl) return { jobId, status: job.status };
    const audioResponse = await fetch(outputUrl);
    if (!audioResponse.ok) throw new Error("Kits output audio could not be downloaded.");
    const mimeType = audioResponse.headers.get("content-type") ?? "audio/wav";
    return { jobId, status: "success", audio: { audioBase64: Buffer.from(await audioResponse.arrayBuffer()).toString("base64"), mimeType, fileName: `dozi-kits-${jobId}.${mimeType.includes("mpeg") ? "mp3" : "wav"}`, durationSeconds: 0, providerId: this.id, jobId } };
  }

  async previewVoice(): Promise<GeneratedVoiceAudio> { throw new Error("Kits does not expose preview audio for voice models through this API."); }
  regenerateSection(request: VoiceGenerationRequest) { return this.generateVocals(request); }
  async exportAudio(audio: GeneratedVoiceAudio) { return audio; }
}

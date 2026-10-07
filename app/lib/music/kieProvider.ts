import type { GeneratedMusicTrack, MusicProvider, MusicTask, MusicTaskStatus, SongCoverRequest, SongGenerationRequest } from "./types";

type FetchLike = typeof fetch;

const API_BASE = "https://api.kie.ai";
const UPLOAD_BASE = "https://kieai.redpandaai.co";

function getRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? value as Record<string, unknown> : null;
}

function getString(record: Record<string, unknown> | null, ...keys: string[]) {
  for (const key of keys) {
    const value = record?.[key];
    if (typeof value === "string" && value) return value;
  }
  return undefined;
}

function parseTracks(payload: unknown): GeneratedMusicTrack[] {
  const root = getRecord(payload);
  const data = getRecord(root?.data);
  let result: unknown = data?.resultJson ?? data?.result_json;
  if (typeof result === "string") {
    try { result = JSON.parse(result); } catch { result = undefined; }
  }
  const resultRecord = getRecord(result);
  const response = getRecord(data?.response) ?? getRecord(resultRecord?.response) ?? resultRecord;
  const candidates = response?.sunoData ?? response?.suno_data ?? response?.data ?? data?.sunoData;
  if (!Array.isArray(candidates)) return [];
  return candidates.flatMap((candidate, index) => {
    const track = getRecord(candidate);
    const audioUrl = getString(track, "audio_url", "audioUrl");
    if (!audioUrl) return [];
    return [{
      id: getString(track, "id") ?? `track-${index + 1}`,
      title: getString(track, "title") ?? `Generated track ${index + 1}`,
      audioUrl,
      streamAudioUrl: getString(track, "stream_audio_url", "streamAudioUrl"),
      imageUrl: getString(track, "image_url", "imageUrl"),
      durationSeconds: typeof track?.duration === "number" ? track.duration : undefined,
      model: getString(track, "model_name", "model"),
      style: getString(track, "tags", "style"),
    }];
  });
}

async function readResponse(response: Response) {
  const payload = await response.json().catch(() => null) as unknown;
  if (!response.ok) {
    const root = getRecord(payload);
    throw new Error(getString(root, "message", "msg", "error") ?? `Kie.ai request failed (${response.status}).`);
  }
  return payload;
}

export class KieMusicProvider implements MusicProvider {
  readonly id = "kie";
  readonly name = "Kie.ai";
  readonly capabilities = ["generate", "cover"] as const;
  readonly configured: boolean;

  constructor(private readonly apiKey = process.env.KIE_API_KEY ?? "", private readonly fetcher: FetchLike = fetch) {
    this.configured = Boolean(apiKey);
  }

  private async createTask(model: string, input: Record<string, unknown>): Promise<MusicTask> {
    const callbackUrl = process.env.KIE_CALLBACK_URL;
    const response = await this.fetcher(`${API_BASE}/api/v1/jobs/createTask`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, ...(callbackUrl ? { callBackUrl: callbackUrl } : {}), input }),
    });
    const payload = await readResponse(response);
    const root = getRecord(payload);
    const data = getRecord(root?.data);
    const taskId = getString(data, "taskId", "task_id") ?? getString(root, "taskId", "task_id");
    if (!taskId) throw new Error("Kie.ai did not return a task ID.");
    return { taskId, providerId: this.id, status: "queued" };
  }

  generateSong(request: SongGenerationRequest) {
    return this.createTask("ai-music-api/generate", {
      prompt: request.lyrics.slice(0, 5000),
      custom_mode: true,
      instrumental: request.instrumental,
      model: request.model ?? "V6",
      style: request.style.slice(0, 1000),
      title: request.title.slice(0, 80),
      ...(request.negativeTags ? { negative_tags: request.negativeTags } : {}),
      ...(request.vocalGender ? { vocal_gender: request.vocalGender } : {}),
    });
  }

  async coverSong(request: SongCoverRequest) {
    const uploadUrl = request.sourceAudioUrl ?? (request.sourceAudioDataUrl
      ? await this.uploadDataUrl(request.sourceAudioDataUrl, request.sourceFileName ?? "dozi-cover-source.wav")
      : "");
    if (!uploadUrl) throw new Error("Choose source audio before creating a cover.");
    return this.createTask("ai-music-api/upload-and-cover-audio", {
      upload_url: uploadUrl,
      prompt: request.lyrics.slice(0, 5000),
      custom_mode: true,
      instrumental: request.instrumental,
      model: request.model ?? "V6",
      style: request.style.slice(0, 1000),
      title: request.title.slice(0, 80),
      ...(request.negativeTags ? { negative_tags: request.negativeTags } : {}),
      ...(request.vocalGender ? { vocal_gender: request.vocalGender } : {}),
    });
  }

  private async uploadDataUrl(dataUrl: string, fileName: string) {
    const match = /^data:([^;,]+);base64,(.+)$/.exec(dataUrl);
    if (!match) throw new Error("The source audio could not be read.");
    const bytes = Buffer.from(match[2], "base64");
    const form = new FormData();
    form.append("file", new Blob([bytes], { type: match[1] }), fileName);
    form.append("uploadPath", "dozi-music-studio/covers");
    form.append("fileName", fileName);
    const response = await this.fetcher(`${UPLOAD_BASE}/api/file-stream-upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}` },
      body: form,
    });
    const payload = await readResponse(response);
    const data = getRecord(getRecord(payload)?.data);
    const url = getString(data, "downloadUrl", "download_url", "url");
    if (!url) throw new Error("Kie.ai uploaded the source but did not return a download URL.");
    return url;
  }

  async getTaskStatus(taskId: string): Promise<MusicTaskStatus> {
    const response = await this.fetcher(`${API_BASE}/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`, {
      headers: { Authorization: `Bearer ${this.apiKey}` },
    });
    const payload = await readResponse(response);
    const data = getRecord(getRecord(payload)?.data);
    const rawStatus = (getString(data, "status") ?? "").toUpperCase();
    const tracks = parseTracks(payload);
    const failed = rawStatus.includes("FAIL") || rawStatus.includes("ERROR");
    const complete = rawStatus === "SUCCESS" || tracks.length > 0;
    return {
      taskId,
      providerId: this.id,
      status: failed ? "failed" : complete ? "complete" : rawStatus === "PENDING" ? "queued" : "processing",
      ...(tracks.length ? { tracks } : {}),
      ...(failed ? { error: getString(data, "errorMessage", "error_message") ?? "Kie.ai could not generate this song." } : {}),
    };
  }
}

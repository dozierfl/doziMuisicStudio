import type { VoiceProfile } from "../../types/voice";
import type { GeneratedVoiceAudio, VoiceGenerationRequest, VoiceProvider } from "./types";

const VOICES: VoiceProfile[] = [
  { id: "pop-male", providerId: "dozi-demo", name: "Pop Male", gender: "Male", genre: ["Pop"], vocalRange: "Tenor", energy: 8, brightness: 8, warmth: 5, notes: "Bright, modern lead with a clean upper register.", previewAvailable: true },
  { id: "soul-female", providerId: "dozi-demo", name: "Soul Female", gender: "Female", genre: ["Soul", "Gospel"], vocalRange: "Mezzo-soprano", energy: 7, brightness: 6, warmth: 9, notes: "Warm, expressive tone suited to emotional phrasing.", previewAvailable: true },
  { id: "country-male", providerId: "dozi-demo", name: "Country Male", gender: "Male", genre: ["Country"], vocalRange: "Baritone", energy: 6, brightness: 5, warmth: 8, notes: "Grounded baritone with an intimate storytelling character.", previewAvailable: true },
  { id: "rnb-female", providerId: "dozi-demo", name: "R&B Female", gender: "Female", genre: ["R&B", "Neo-Soul"], vocalRange: "Alto", energy: 7, brightness: 5, warmth: 9, notes: "Smooth lower register with agile melodic movement.", previewAvailable: true },
  { id: "hiphop-male", providerId: "dozi-demo", name: "Hip Hop Male", gender: "Male", genre: ["Hip Hop"], vocalRange: "Baritone", energy: 9, brightness: 6, warmth: 5, notes: "Rhythmic, forward delivery with tight timing.", previewAvailable: true },
  { id: "rock-female", providerId: "dozi-demo", name: "Rock Female", gender: "Female", genre: ["Rock"], vocalRange: "Mezzo-soprano", energy: 10, brightness: 8, warmth: 5, notes: "Powerful midrange with controlled edge.", previewAvailable: true },
];

function writeString(view: DataView, offset: number, value: string) {
  for (let index = 0; index < value.length; index += 1) view.setUint8(offset + index, value.charCodeAt(index));
}

function createDemoWav(seed: string, durationSeconds = 4) {
  const sampleRate = 16_000;
  const sampleCount = sampleRate * durationSeconds;
  const buffer = new ArrayBuffer(44 + sampleCount * 2);
  const view = new DataView(buffer);
  writeString(view, 0, "RIFF"); view.setUint32(4, 36 + sampleCount * 2, true); writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  writeString(view, 36, "data"); view.setUint32(40, sampleCount * 2, true);
  const seedValue = [...seed].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  for (let index = 0; index < sampleCount; index += 1) {
    const time = index / sampleRate;
    const phrase = Math.floor(time * 2) % 5;
    const frequency = 196 + ((seedValue + phrase * 37) % 9) * 18;
    const envelope = Math.min(1, time * 8) * Math.min(1, (durationSeconds - time) * 6) * (0.65 + 0.35 * Math.sin(Math.PI * time));
    const sample = (Math.sin(2 * Math.PI * frequency * time) + 0.25 * Math.sin(4 * Math.PI * frequency * time)) * envelope * 0.16;
    view.setInt16(44 + index * 2, Math.max(-1, Math.min(1, sample)) * 32767, true);
  }
  return Buffer.from(buffer).toString("base64");
}

async function generate(request: VoiceGenerationRequest): Promise<GeneratedVoiceAudio> {
  return { audioBase64: createDemoWav(`${request.voiceId}:${request.lyrics}:${request.section}`), mimeType: "audio/wav", fileName: `dozi-${request.section}-demo.wav`, durationSeconds: 4, providerId: "dozi-demo" };
}

export const demoVoiceProvider: VoiceProvider = {
  id: "dozi-demo",
  name: "Dozi Local Demo",
  isDemo: true,
  async listVoices() { return VOICES; },
  generateVocals: generate,
  async previewVoice(voiceId) { return generate({ voiceId, lyrics: "Voice preview", arrangement: "", section: "full-song", settings: { expression: 50, emotion: 50, aggressiveness: 50, breathiness: 50, pitchStability: 50, vibrato: 50, timing: 50, dynamics: 50, pronunciation: 50 } }); },
  regenerateSection: generate,
  async getGenerationStatus(jobId) { return { jobId, status: "success" }; },
  async exportAudio(audio, format) {
    if (format !== "wav") throw new Error("The local demo provider exports WAV only. Connect a production provider for MP3 export.");
    return audio;
  },
};

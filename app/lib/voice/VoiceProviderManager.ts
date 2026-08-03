import type { VoiceProvider } from "./types";

export class VoiceProviderManager {
  private readonly providers = new Map<string, VoiceProvider>();

  register(provider: VoiceProvider) { this.providers.set(provider.id, provider); return this; }
  listProviders() { return [...this.providers.values()]; }
  get(providerId: string) {
    const provider = this.providers.get(providerId);
    if (!provider) throw new Error(`Voice provider "${providerId}" is not configured.`);
    return provider;
  }
  async listVoices() {
    const results = await Promise.allSettled(this.listProviders().map((provider) => provider.listVoices()));
    return results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  }
  generateVocals(providerId: string, request: Parameters<VoiceProvider["generateVocals"]>[0]) { return this.get(providerId).generateVocals(request); }
  previewVoice(providerId: string, voiceId: string) { return this.get(providerId).previewVoice(voiceId); }
  getGenerationStatus(providerId: string, jobId: string) { return this.get(providerId).getGenerationStatus(jobId); }
}

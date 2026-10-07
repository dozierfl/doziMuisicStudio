import type { MusicProvider, SongCoverRequest, SongGenerationRequest } from "./types";

export class MusicProviderManager {
  private readonly providers = new Map<string, MusicProvider>();

  register(provider: MusicProvider) {
    this.providers.set(provider.id, provider);
    return this;
  }

  listProviders() {
    return [...this.providers.values()].map(({ id, name, configured, capabilities }) => ({
      id,
      name,
      configured,
      capabilities,
    }));
  }

  get(providerId: string) {
    const provider = this.providers.get(providerId);
    if (!provider) throw new Error(`Music provider "${providerId}" is not available.`);
    if (!provider.configured) throw new Error(`${provider.name} is not configured. Add KIE_API_KEY to .env.local.`);
    return provider;
  }

  generateSong(providerId: string, request: SongGenerationRequest) {
    return this.get(providerId).generateSong(request);
  }

  coverSong(providerId: string, request: SongCoverRequest) {
    return this.get(providerId).coverSong(request);
  }

  getTaskStatus(providerId: string, taskId: string) {
    return this.get(providerId).getTaskStatus(taskId);
  }
}

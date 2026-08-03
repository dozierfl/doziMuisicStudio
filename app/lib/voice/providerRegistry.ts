import { demoVoiceProvider } from "./demoProvider";
import type { VoiceProvider } from "./types";

const providers: VoiceProvider[] = [demoVoiceProvider];

export function getVoiceProviders() { return providers; }

export function getVoiceProvider(providerId?: string) {
  const provider = providers.find((candidate) => candidate.id === providerId) ?? providers[0];
  if (!provider) throw new Error("No voice provider is configured.");
  return provider;
}

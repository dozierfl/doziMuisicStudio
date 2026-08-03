import { demoVoiceProvider } from "./demoProvider";
import { KitsProvider } from "./kitsProvider";
import { VoiceProviderManager } from "./VoiceProviderManager";

const manager = new VoiceProviderManager().register(demoVoiceProvider);
if (process.env.KITS_API_KEY) manager.register(new KitsProvider(process.env.KITS_API_KEY));

export function getVoiceProviderManager() { return manager; }
export function getVoiceProviders() { return manager.listProviders(); }

export function getVoiceProvider(providerId?: string) {
  return manager.get(providerId ?? "dozi-demo");
}

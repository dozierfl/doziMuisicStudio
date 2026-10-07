import { KieMusicProvider } from "./kieProvider";
import { MusicProviderManager } from "./MusicProviderManager";

let manager: MusicProviderManager | undefined;

export function getMusicProviderManager() {
  manager ??= new MusicProviderManager().register(new KieMusicProvider());
  return manager;
}

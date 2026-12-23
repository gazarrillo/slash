import { AudioPlayer, type AudioPlayerStatus } from "app-slashuikit";

export type { AudioPlayerStatus };

export function createAudioPlayer(): AudioPlayer {
  return new AudioPlayer();
}

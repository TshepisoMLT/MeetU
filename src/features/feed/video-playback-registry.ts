import type { VideoPlayer } from 'expo-video';

let activePlayer: VideoPlayer | null = null;

export function claimVideoPlayback(player: VideoPlayer) {
  if (activePlayer && activePlayer !== player) {
    activePlayer.pause();
  }
  activePlayer = player;
}

export function releaseVideoPlayback(player: VideoPlayer) {
  if (activePlayer === player) {
    activePlayer.pause();
    activePlayer = null;
  }
}

export function pauseActiveVideoPlayback() {
  activePlayer?.pause();
}

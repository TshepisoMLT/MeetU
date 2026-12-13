import type { VideoPlayer } from 'expo-video';

type ActiveVideo = { player: VideoPlayer; postId: string };

let activeVideo: ActiveVideo | null = null;

export function claimVideoPlayback(player: VideoPlayer, postId: string) {
  if (activeVideo && activeVideo.player !== player) {
    activeVideo.player.pause();
  }
  activeVideo = { player, postId };
}

export function releaseVideoPlayback(player: VideoPlayer) {
  if (activeVideo?.player === player) {
    activeVideo.player.pause();
    activeVideo = null;
  }
}

export function pauseActiveVideoPlayback() {
  activeVideo?.player.pause();
}

/** Pause the active player only after its feed item leaves the visible set. */
export function pauseVideoPlaybackIfNotVisible(visiblePostIds: ReadonlySet<string>) {
  if (activeVideo && !visiblePostIds.has(activeVideo.postId)) {
    activeVideo.player.pause();
  }
}

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('video post composes the shared post and engagement components', async () => {
  const source = await read('../../src/components/post/video-only-post.tsx');
  for (const component of ['PostCard', 'PostHeader', 'TextPostBody', 'VideoPlayer', 'PostActions', 'LikesSummary', 'CommentPreview', 'CommentComposer']) {
    assert.match(source, new RegExp('<' + component + '\\b'));
  }
});

test('video player is a landscape contained player with explicit user playback', async () => {
  const source = await read('../../src/components/post/video-player.tsx');
  assert.match(source, /aspectRatio: 16 \/ 9/);
  assert.match(source, /contentFit="contain"/);
  assert.match(source, /nativeControls={false}/);
  assert.match(source, /claimVideoPlayback\(player, postId\)/);
  assert.doesNotMatch(source, /\.play\(\);\s*\}\s*\);/);
});

test('video player supports seek, time updates, audio and fullscreen controls', async () => {
  const source = await read('../../src/components/post/video-player.tsx');
  assert.match(source, /timeUpdateEventInterval = 0\.25/);
  assert.match(source, /player\.currentTime =/);
  assert.match(source, /Mute video/);
  assert.match(source, /Unmute video/);
  assert.match(source, /enterFullscreen/);
  assert.match(source, /accessibilityRole="adjustable"/);
});

test('video player has loading, buffering, error retry and replay states', async () => {
  const source = await read('../../src/components/post/video-player.tsx');
  assert.match(source, /ActivityIndicator/);
  assert.match(source, /isBuffering/);
  assert.match(source, /status === 'error'/);
  assert.match(source, /replaceAsync\(uri\)/);
  assert.match(source, /player\.replay\(\)/);
});

test('only one feed video can be active and players are released on unmount', async () => {
  const [registry, player] = await Promise.all([
    read('../../src/features/feed/video-playback-registry.ts'),
    read('../../src/components/post/video-player.tsx'),
  ]);
  assert.match(registry, /activeVideo\.player\.pause\(\)/);
  assert.match(registry, /pauseVideoPlaybackIfNotVisible/);
  assert.match(player, /releaseVideoPlayback\(player\)/);
  assert.match(player, /state !== 'active'/);
});

test('Home renders video fixtures and demo data includes captioned and uncaptioned posts', async () => {
  const [screen, data, videos] = await Promise.all([
    read('../../app/(tabs)/index.tsx'),
    read('../../src/data/mock-data.ts'),
    read('../../src/data/dummy/video-posts.json'),
  ]);
  assert.match(screen, /<VideoOnlyPost/);
  assert.match(data, /export const mockVideoPosts/);
  assert.match(data, /const videoCaptions = \[/);
  assert.match(videos, /bun33s\\.mp4/);
  assert.match(data, /BigBuckBunny\.mp4/);
  assert.match(data, /ElephantsDream\.mp4/);
});

test('video dependency matches the current Expo SDK 58 recommendation', async () => {
  const packageJson = JSON.parse(await read('../../package.json'));
  assert.equal(packageJson.dependencies['expo-video'], '~58.0.14');
});

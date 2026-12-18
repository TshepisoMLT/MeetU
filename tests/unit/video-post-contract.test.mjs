import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const post = (name) => '../../src/features/feed/components/post/' + name;

test('video post composes feature-owned post and engagement components', async () => {
  const source = await read(post('video-only-post.tsx'));
  for (const component of ['PostCard', 'PostHeader', 'TextPostBody', 'VideoPlayer', 'PostActions', 'LikesSummary', 'CommentPreview', 'CommentComposer']) {
    assert.match(source, new RegExp('<' + component + '\\b'));
  }
});

test('video player is a landscape contained player with explicit user playback', async () => {
  const source = await read(post('video-player.tsx'));
  assert.match(source, /aspectRatio: 16 \/ 9/);
  assert.match(source, /contentFit="contain"/);
  assert.match(source, /nativeControls={false}/);
  assert.match(source, /claimVideoPlayback\(player, postId\)/);
  assert.doesNotMatch(source, /\.play\(\);\s*\}\s*\);/);
});

test('video player supports seek, time updates, audio and fullscreen controls', async () => {
  const source = await read(post('video-player.tsx'));
  assert.match(source, /timeUpdateEventInterval = 0\.25/);
  assert.match(source, /player\.currentTime =/);
  assert.match(source, /Mute video/);
  assert.match(source, /Unmute video/);
  assert.match(source, /enterFullscreen/);
  assert.match(source, /accessibilityRole="adjustable"/);
});

test('video player has loading, buffering, error retry and replay states', async () => {
  const source = await read(post('video-player.tsx'));
  assert.match(source, /ActivityIndicator/);
  assert.match(source, /isBuffering/);
  assert.match(source, /status === 'error'/);
  assert.match(source, /replaceAsync\(uri\)/);
  assert.match(source, /player\.replay\(\)/);
});

test('only one feed video can be active and players are released on unmount', async () => {
  const [registry, player] = await Promise.all([
    read('../../src/features/feed/video-playback-registry.ts'),
    read(post('video-player.tsx')),
  ]);
  assert.match(registry, /activeVideo\.player\.pause\(\)/);
  assert.match(registry, /pauseVideoPlaybackIfNotVisible/);
  assert.match(player, /releaseVideoPlayback\(player\)/);
  assert.match(player, /state !== 'active'/);
});

test('Home renders video fixtures from the centralized dataset', async () => {
  const [screen, adapter, videos] = await Promise.all([
    read('../../src/features/feed/screens/home-feed-screen.tsx'),
    read('../../src/features/feed/data/demo-feed-data.ts'),
    read('../../src/features/feed/data/fixtures/video-posts.json'),
  ]);
  assert.match(screen, /<VideoOnlyPost/);
  assert.match(adapter, /export const mockVideoPosts/);
  assert.match(videos, /720p-5s\.mp4/);
  assert.match(videos, /bun33s\.mp4/);
  assert.match(videos, /sintel1m720p\.mp4/);
});

test('video dependency matches the current Expo SDK 58 recommendation', async () => {
  const packageJson = JSON.parse(await read('../../package.json'));
  assert.equal(packageJson.dependencies['expo-video'], '~58.0.14');
});

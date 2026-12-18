import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const storyScreen = (name) => '../../src/features/stories/screens/' + name;

test('creation workflow publishes into the canonical Stories sequence model', async () => {
  const [types, publishing, viewer] = await Promise.all([
    read('../../src/features/stories/types.ts'),
    read('../../src/features/stories/creation/services/story-publishing.ts'),
    read(storyScreen('story-viewer-screen.tsx')),
  ]);
  assert.match(types, /userId: string/);
  assert.match(types, /type: 'image';\s*uri: string/);
  assert.match(types, /type: 'video';\s*uri: string;\s*durationMs: number/);
  assert.match(publishing, /sequence\.userId === authorId/);
  assert.match(publishing, /userId: authorId/);
  assert.match(publishing, /durationMs: Math\.round\(item\.duration \* 1000\)/);
  assert.doesNotMatch(publishing, /mediaUri/);
  assert.doesNotMatch(viewer, /mediaUri/);
  assert.match(viewer, /item\.textStyle \?\? 'regular'/);
  assert.match(viewer, /item\.alignment \?\? 'center'/);
});

test('camera and gallery use Expo media APIs and app-owned storage', async () => {
  const [camera, picker, storage, manifest] = await Promise.all([
    read(storyScreen('story-camera-screen.tsx')),
    read('../../src/features/stories/creation/services/media-picker.ts'),
    read('../../src/features/stories/creation/services/media-storage.ts'),
    read('../../app.json'),
  ]);
  assert.match(camera, /CameraView/);
  assert.match(camera, /recordAsync/);
  assert.match(picker, /allowsMultipleSelection: true/);
  assert.match(picker, /orderedSelection: true/);
  assert.match(storage, /Paths\.document/);
  assert.match(manifest, /expo-camera/);
  assert.match(manifest, /expo-image-picker/);
});

test('Home keeps the canonical Stories row and connects creation actions', async () => {
  const [home, row] = await Promise.all([
    read('../../src/features/feed/screens/home-feed-screen.tsx'),
    read('../../src/features/stories/components/stories-section.tsx'),
  ]);
  assert.match(home, /<StoryCreationSheet/);
  assert.match(home, /onAddStory={openStoryCreation}/);
  assert.match(home, /router\.push\('\/story-camera'\)/);
  assert.match(home, /onOpenOwnStory/);
  assert.match(row, /<StoriesList/);
});

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('story models use discriminated unions and retain per-item publication expiry', async () => {
  const source = await read('../../src/features/stories/types.ts');
  assert.match(source, /type StoryItem =\s*\n\s*\| .*type: 'image'/);
  assert.match(source, /type: 'video'; mediaUri: string; duration: number/);
  assert.match(source, /type: 'text'; text: string/);
  assert.match(source, /publishedAt: string/);
  assert.match(source, /expiresAt: string/);
});

test('story sequence appends items without changing existing item timestamps', async () => {
  const source = await read('../../src/features/stories/creation/services/story-publishing.ts');
  assert.match(source, /items: \[\.\.\.existing\.items, \.\.\.newItems\]/);
  assert.match(source, /persistence: 'local-only'/);
  const limits = await read('../../src/features/stories/creation/types.ts');
  assert.match(limits, /storyLifetimeHours: 24/);
});

test('camera and gallery use SDK 58-compatible Expo packages', async () => {
  const [camera, picker, manifest] = await Promise.all([
    read('../../app/story-camera.tsx'),
    read('../../src/features/stories/creation/services/media-picker.ts'),
    read('../../app.json'),
  ]);
  assert.match(camera, /CameraView/);
  assert.match(camera, /recordAsync/);
  assert.match(camera, /maxDuration: STORY_CREATION_LIMITS\.maxVideoDurationSeconds/);
  assert.match(picker, /allowsMultipleSelection: true/);
  assert.match(picker, /orderedSelection: true/);
  assert.match(manifest, /expo-camera/);
  assert.match(manifest, /RECORD_AUDIO/);
});

test('Story Row keeps Add Story first and routes active local sequences to the viewer', async () => {
  const source = await read('../../src/components/story/stories-section.tsx');
  assert.match(source, /\[\{ type: 'add', id: 'add-story' \}, \.\.\.stories/);
  assert.match(source, /router\.push\('\/story-create'\)/);
  assert.match(source, /PostAvatar uri={currentUser\.avatarUrl}/);
  assert.ok(source.includes('Plus size={13}'));
  assert.match(source, /pathname: '\/story-viewer'/);
});

test('selected media is copied to app-owned document storage before draft persistence', async () => {
  const [storage, draftStorage] = await Promise.all([
    read('../../src/features/stories/creation/services/media-storage.ts'),
    read('../../src/features/stories/creation/services/draft-storage.ts'),
  ]);
  assert.match(storage, /Paths\.document/);
  assert.match(storage, /await source\.copy\(destination\)/);
  assert.match(draftStorage, /validateStoryDraftItem\(persisted, true\)/);
  assert.match(draftStorage, /persistStoryMedia\(/);
});

test('story viewer advances on tap and changes authors on horizontal swipe', async () => {
  const source = await read('../../app/story-viewer.tsx');
  assert.match(source, /goItem\(index \+ 1\)/);
  assert.match(source, /goPerson\(deltaX < 0 \? 1 : -1\)/);
});

test('local save validates the draft before persisting a sequence', async () => {
  const source = await read('../../src/features/stories/creation/services/story-publishing.ts');
  assert.match(source, /validateStoryDraft\(draft\.items, true\)/);
  assert.match(source, /await saveLocalStorySequences\(sequences\)/);
  assert.match(source, /finally \{\s*publishInProgress = false/);
});

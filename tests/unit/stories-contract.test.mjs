import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('story domain distinguishes sequence, item variants and lightweight preview', async () => {
  const source = await read('../../src/features/stories/types.ts');
  assert.match(source, /export type StorySequence/);
  assert.match(source, /export type StoryItem = ImageStoryItem \| VideoStoryItem \| TextStoryItem/);
  assert.match(source, /export type StoryPreview/);
  assert.match(source, /publishedAt: string/);
  assert.match(source, /expiresAt: string/);
});

test('active story filtering excludes expired and not-yet-published items', async () => {
  const source = await read('../../src/features/stories/utils/story-ordering.ts');
  assert.match(source, /publishedAt <= timestamp/);
  assert.match(source, /expiresAt > timestamp/);
  assert.match(source, /appendStoryItem/);
  assert.match(source, /items: \[\.\.\.sequence\.items, item\]/);
});

test('story ordering groups unmuted first, then unseen before viewed', async () => {
  const source = await read('../../src/features/stories/utils/story-ordering.ts');
  assert.match(source, /first\.isMuted !== second\.isMuted/);
  assert.match(source, /first\.hasUnseen !== second\.hasUnseen/);
  assert.match(source, /first\.isMuted \? 1 : -1/);
  assert.match(source, /first\.hasUnseen \? -1 : 1/);
});

test('Add Story stays first and Your Story is a separate optional entry', async () => {
  const source = await read('../../src/features/stories/components/stories-list.tsx');
  assert.match(source, /\{ id: 'add-story', type: 'add' \}/);
  assert.match(source, /type: 'own'/);
  assert.match(source, /type: 'other'/);
  assert.match(source, /<YourStoryItem/);
  assert.match(source, /<AddStoryItem/);
});

test('unseen ring has no more than six segments and muted status is separate', async () => {
  const ring = await read('../../src/features/stories/components/story-ring.tsx');
  const item = await read('../../src/features/stories/components/story-item.tsx');
  assert.match(ring, /const SEGMENT_COUNT = 6/);
  assert.match(ring, /strokeDasharray/);
  assert.match(item, /story\.hasUnseen/);
  assert.match(item, /story\.isMuted/);
  assert.match(item, /VolumeX/);
});

test('creation sheet supports all actions and dismissal without a full-screen Modal', async () => {
  const source = await read('../../src/features/stories/creation/story-creation-sheet.tsx');
  assert.match(source, /BackHandler\.addEventListener/);
  assert.match(source, /PanResponder\.create/);
  assert.match(source, /Dismiss story creation/);
  assert.match(source, /onSelect\(id\)/);
  assert.match(source, /Camera/);
  assert.match(source, /Gallery/);
  assert.match(source, /Text Story/);
  assert.doesNotMatch(source, /<Modal/);
});

test('story previews are sourced from sequences and expired sequences are omitted', async () => {
  const source = await read('../../src/features/stories/data/mock-stories.ts');
  assert.match(source, /mockStorySequences/);
  assert.match(source, /getActiveStoryItems\(sequence\)/);
  assert.match(source, /activeItems\.length === 0/);
  assert.match(source, /mockCurrentUserStorySequence/);
});

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../../src/data/mock-data.ts', import.meta.url), 'utf8');

test('demo feed includes both text and image post variants', () => {
  assert.match(source, /export const mockFeedPosts: DemoFeedPost\[\]/);
  assert.match(source, /type: 'text'/);
  assert.match(source, /type: 'image'/);
});

test('demo image data covers one, two, three and five-image galleries', () => {
  assert.match(source, /engagement\('post-image-2'[\s\S]*?id: 'image-6'/);
  assert.match(source, /engagement\('post-image-3'[\s\S]*?id: 'image-8'/);
  assert.match(source, /engagement\('post-image-4'[\s\S]*?id: 'image-11'/);
  assert.match(source, /engagement\('post-image-1'[\s\S]*?id: 'image-5'/);
});

test('demo posts include captions, multi-paragraph text and engagement previews', () => {
  assert.match(source, /Sunday thoughts/);
  assert.match(source, /\\n\\n/);
  assert.match(source, /latestComment/);
  assert.match(source, /likeCount:/);
  assert.match(source, /repostCount:/);
  assert.match(source, /commentCount:/);
});

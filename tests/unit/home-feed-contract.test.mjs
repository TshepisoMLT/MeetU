import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('Home uses one vertical FlatList and keeps Stories in its list header', async () => {
  const source = await read('../../app/(tabs)/index.tsx');
  assert.match(source, /<FlatList/);
  assert.match(source, /ListHeaderComponent={storiesHeader}/);
  assert.match(source, /<HomeHeader\s*\/>/);
  assert.doesNotMatch(source, /<ScrollView/);
  assert.match(source, /onEndReached={loadMore}/);
  assert.match(source, /refreshControl=/);
});

test('Stories use a horizontal FlatList with Add Story first', async () => {
  const source = await read('../../src/components/story/stories-section.tsx');
  assert.match(source, /horizontal/);
  assert.match(source, /\[\{ type: 'add', id: 'add-story' \}, \.\.\.stories/);
  assert.match(source, /storyUnseenRing/);
  assert.match(source, /story\?\.isMuted/);
});

test('feed uses one discriminated renderer and stable post IDs', async () => {
  const source = await read('../../app/(tabs)/index.tsx');
  assert.match(source, /switch \(item\.type\)/);
  assert.match(source, /keyExtractor/);
  assert.match(source, /item\.post\.id/);
});

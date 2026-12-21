import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('Home uses one vertical FlatList and keeps Stories in its list header', async () => {
  const source = await read('../../src/features/feed/screens/home-feed-screen.tsx');
  assert.match(source, /<FlatList/);
  assert.match(source, /ListHeaderComponent={storiesHeader}/);
  assert.match(source, /<HomeHeader\s*\/>/);
  assert.doesNotMatch(source, /<ScrollView/);
  assert.match(source, /onEndReached={loadMore}/);
  assert.match(source, /refreshControl=/);
});

test('Home preserves the feed renderer and adds the creation sheet outside the list', async () => {
  const source = await read('../../src/features/feed/screens/home-feed-screen.tsx');
  assert.match(source, /switch \(item\.type\)/);
  assert.match(source, /keyExtractor/);
  assert.match(source, /item\.post\.id/);
  assert.match(source, /<StoryCreationSheet/);
  assert.match(source, /onAddStory={openStoryCreation}/);
});

test('Home feed still has one vertical list and story list is independently horizontal', async () => {
  const source = await read('../../src/features/feed/screens/home-feed-screen.tsx');
  const storyList = await read('../../src/features/stories/components/stories-list.tsx');
  assert.equal((source.match(/<FlatList\s/g) ?? []).length, 1);
  assert.match(storyList, /horizontal/);
  assert.match(storyList, /showsHorizontalScrollIndicator={false}/);
});

test('pagination removes duplicates against existing posts and within the incoming page', async () => {
  const hook = await read('../../src/features/feed/use-home-feed.ts');
  assert.match(hook, /const seenIds = new Set\(current\.map\(\(item\) => item\.post\.id\)\);/);
  assert.match(hook, /page\.items\.filter\(\(item\) => \{\s*if \(seenIds\.has\(item\.post\.id\)\) return false;\s*seenIds\.add\(item\.post\.id\);\s*return true;\s*\}\)/);
});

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

test('initial feed responses are ignored after a newer request supersedes them', async () => {
  const hook = await read('../../src/features/feed/use-home-feed.ts');
  assert.match(hook, /const requestVersion = \+\+requestVersionRef\.current;/);
  assert.match(hook, /if \(!isActive \|\| requestVersion !== requestVersionRef\.current\) return;/);
  assert.match(hook, /if \(isActive && requestVersion === requestVersionRef\.current\) \{/);
});

test('refresh invalidates older feed requests and only its current request clears refresh state', async () => {
  const hook = await read('../../src/features/feed/use-home-feed.ts');
  assert.match(hook, /const requestVersion = \+\+requestVersionRef\.current;[\s\S]*?setIsRefreshing\(true\);/);
  assert.match(hook, /if \(requestVersion !== requestVersionRef\.current\) return;[\s\S]*?setPosts\(page\.items\);/);
  assert.match(hook, /if \(requestVersion === requestVersionRef\.current\) \{\s*refreshingRef\.current = false;\s*setIsRefreshing\(false\);/);
});

test('superseded pagination requests cannot clear the active request state', async () => {
  const hook = await read('../../src/features/feed/use-home-feed.ts');
  assert.match(hook, /if \(requestVersion === requestVersionRef\.current\) \{\s*loadingMoreRef\.current = false;\s*setIsLoadingMore\(false\);/);
});

test('a refresh that supersedes the first load also settles initial loading', async () => {
  const hook = await read('../../src/features/feed/use-home-feed.ts');
  assert.match(hook, /if \(requestVersion === requestVersionRef\.current\) \{\s*refreshingRef\.current = false;\s*setIsRefreshing\(false\);\s*setIsInitialLoading\(false\);/);
});


test('pagination removes duplicates against existing posts and within the incoming page', async () => {
  const hook = await read('../../src/features/feed/use-home-feed.ts');
  assert.match(hook, /const seenIds = new Set\(current\.map\(\(item\) => item\.post\.id\)\);/);
  assert.match(hook, /page\.items\.filter\(\(item\) => \{\s*if \(seenIds\.has\(item\.post\.id\)\) return false;\s*seenIds\.add\(item\.post\.id\);\s*return true;\s*\}\)/);
});

test('refresh errors with existing posts are shown as refresh feedback, not pagination failures', async () => {
  const hook = await read('../../src/features/feed/use-home-feed.ts');
  const screen = await read('../../src/features/feed/screens/home-feed-screen.tsx');
  assert.match(hook, /errorKind,\s*refresh,/);
  assert.match(screen, /errorKind === 'refresh' && error && posts\.length > 0/);
  assert.match(screen, /accessibilityLabel="Retry feed refresh"/);
  assert.match(screen, /onPress={retry}/);
  assert.match(screen, /errorKind === 'more' && error && posts\.length > 0/);
  assert.doesNotMatch(screen, /if \(error && posts\.length > 0\)/);
});

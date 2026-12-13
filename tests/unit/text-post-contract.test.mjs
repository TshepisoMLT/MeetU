import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('text post composes the shared post card primitives', async () => {
  const source = await read('../../src/components/post/text-only-post.tsx');
  for (const component of [
    'PostCard',
    'PostHeader',
    'TextPostBody',
    'PostActions',
    'LikesSummary',
    'CommentPreview',
    'CommentComposer',
  ]) {
    assert.match(source, new RegExp('<' + component + '\\b'));
  }
});

test('text body supports paragraph text and expandable long posts', async () => {
  const source = await read('../../src/components/post/text-post-body.tsx');
  assert.match(source, /COLLAPSED_CHARACTER_LIMIT/);
  assert.match(source, /expanded/);
  assert.match(source, /See less/);
  assert.match(source, /More/);
  assert.match(source, /selectable/);
});

test('comment composer supports multiline input, emoji, validation and async errors', async () => {
  const source = await read('../../src/components/post/comment-composer.tsx');
  assert.match(source, /multiline/);
  assert.match(source, /EMOJI_OPTIONS/);
  assert.match(source, /trimmed/);
  assert.match(source, /500/);
  assert.match(source, /isSubmitting/);
  assert.match(source, /catch/);
  assert.match(source, /ActivityIndicator/);
});

test('post actions expose engagement counts and an independent share action', async () => {
  const source = await read('../../src/components/post/post-actions.tsx');
  assert.match(source, /likeCount/);
  assert.match(source, /repostCount/);
  assert.match(source, /commentCount/);
  assert.match(source, /label="Share post"/);
  assert.match(source, /label={props.bookmarked/);
});

test('post components consume central theme tokens instead of local color values', async () => {
  const paths = [
    '../../src/components/post/post-card.tsx',
    '../../src/components/post/post-header.tsx',
    '../../src/components/post/post-actions.tsx',
    '../../src/components/post/likes-summary.tsx',
    '../../src/components/post/comment-preview.tsx',
    '../../src/components/post/comment-composer.tsx',
    '../../src/components/post/text-post-body.tsx',
  ];
  const sources = await Promise.all(paths.map(read));
  for (const source of sources) {
    assert.match(source, /useTheme/);
    assert.doesNotMatch(source, /#[0-9a-fA-F]{3,8}\b/);
  }
});

test('Home feed renders text fixtures from the centralized dataset', async () => {
  const [screen, posts, users, comments] = await Promise.all([
    read('../../app/(tabs)/index.tsx'),
    read('../../src/data/dummy/text-posts.json'),
    read('../../src/data/dummy/users.json'),
    read('../../src/data/dummy/comments.json'),
  ]);
  assert.match(screen, /<TextOnlyPost/);
  assert.match(posts, /A reminder that progress is still progress/);
  assert.match(users, /thabo_97/);
  assert.match(comments, /This is exactly what I needed/);
});

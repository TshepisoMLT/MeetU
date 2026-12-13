import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('image post composes existing shared engagement components', async () => {
  const source = await read('../../src/components/post/image-only-post.tsx');
  for (const component of ['PostCard', 'PostHeader', 'PostActions', 'LikesSummary', 'CommentPreview', 'CommentComposer', 'ImagePostContent']) {
    assert.match(source, new RegExp(`<${component}\\b`));
  }
});

test('image grid supports one, two and three visible image layouts without a feed carousel', async () => {
  const source = await read('../../src/components/post/image-grid.tsx');
  assert.match(source, /visibleImages\.length === 1/);
  assert.match(source, /visibleImages\.length === 2/);
  assert.match(source, /const additionalCount = getAdditionalImageCount\(images\.length\)/);
  assert.doesNotMatch(source, /FlatList|ScrollView|horizontal/);
});

test('overflow count is total images minus three visible images', async () => {
  const source = await read('../../src/components/post/image-grid.tsx');
  assert.match(source, /Math\.max\(0, totalImages - 3\)/);
  assert.match(source, /images\.slice\(0, 3\)/);
});

test('gallery opens with all images and the tapped image index', async () => {
  const source = await read('../../src/components/post/image-post-content.tsx');
  assert.match(source, /pathname: '\/image-gallery'/);
  assert.match(source, /images: JSON\.stringify\(images\)/);
  assert.match(source, /index: String\(index\)/);
});

test('image failures have a fallback and overflow scrim is themed', async () => {
  const source = await read('../../src/components/post/image-grid-item.tsx');
  assert.match(source, /onError=\{\(\) => setFailed\(true\)\}/);
  assert.match(source, /ImageOff/);
  assert.match(source, /theme\.colors\.scrim/);
});

test('gallery uses paging only in the full-screen viewer', async () => {
  const gallery = await read('../../app/image-gallery.tsx');
  assert.match(gallery, /horizontal/);
  assert.match(gallery, /pagingEnabled/);
  const grid = await read('../../src/components/post/image-grid.tsx');
  assert.doesNotMatch(grid, /horizontal|FlatList|ScrollView/);
});

test('both themes provide the semantic scrim color', async () => {
  const [light, dark, types] = await Promise.all([
    read('../../src/theme/themes/light.ts'),
    read('../../src/theme/themes/dark.ts'),
    read('../../src/theme/types.ts'),
  ]);
  assert.match(light, /scrim:/);
  assert.match(dark, /scrim:/);
  assert.match(types, /scrim: string/);
});

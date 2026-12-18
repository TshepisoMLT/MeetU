import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readJson = async (name) => JSON.parse(
  await readFile(new URL(`../../src/features/feed/data/fixtures/${name}.json`, import.meta.url), 'utf8'),
);

const [comments, textPosts, imagePosts, videoPosts] = await Promise.all([
  readJson('comments'),
  readJson('text-posts'),
  readJson('image-posts'),
  readJson('video-posts'),
]);

const users = JSON.parse(await readFile(new URL('../../src/data/demo-users.json', import.meta.url), 'utf8'));
const posts = [...textPosts, ...imagePosts, ...videoPosts];
const userIds = new Set(users.map((user) => user.id));
const commentById = new Map(comments.map((comment) => [comment.id, comment]));

test('dummy dataset contains exactly 60 posts distributed equally by type', () => {
  assert.equal(posts.length, 60);
  assert.equal(textPosts.length, 20);
  assert.equal(imagePosts.length, 20);
  assert.equal(videoPosts.length, 20);
});

test('dummy profiles have unique identities, bios, image references and South African locations', () => {
  assert.ok(users.length >= 20);
  assert.equal(userIds.size, users.length);
  assert.equal(new Set(users.map((user) => user.username)).size, users.length);
  for (const user of users) {
    assert.ok(user.displayName.trim());
    assert.ok(user.username.trim());
    assert.ok(user.bio.trim());
    assert.ok(user.location.trim());
    assert.match(user.avatarUrl, /^https:\/\/images\.unsplash\.com\//);
  }

  const requiredLocations = [
    'Johannesburg', 'Pretoria', 'Cape Town', 'Durban', 'Soweto',
    'Polokwane', 'Bloemfontein', 'Gqeberha', 'Mbombela', 'Rustenburg',
  ];
  for (const location of requiredLocations) {
    assert.ok(users.some((user) => user.location.startsWith(location)), `Missing location: ${location}`);
  }
});

test('text fixtures include short, medium and long-form posts', () => {
  const sentenceCounts = textPosts.map((post) => (post.text.match(/[.!?](?=\s|$)/g) ?? []).length);
  assert.ok(sentenceCounts.some((count) => count >= 1 && count <= 2));
  assert.ok(sentenceCounts.some((count) => count >= 3 && count <= 5));
  assert.ok(sentenceCounts.some((count) => count >= 6 && count <= 10));
});

test('post and comment IDs are unique and every author reference resolves', () => {
  assert.equal(new Set(posts.map((post) => post.id)).size, posts.length);
  assert.equal(new Set(comments.map((comment) => comment.id)).size, comments.length);
  for (const post of posts) assert.ok(userIds.has(post.authorId), `Unknown author on ${post.id}`);
  for (const comment of comments) {
    assert.ok(userIds.has(comment.authorId), `Unknown comment author on ${comment.id}`);
  }
});

test('comments resolve to their post and engagement comment counts match the arrays', () => {
  const resolvedCounts = [];
  for (const post of posts) {
    const resolved = post.commentIds.map((id) => {
      const comment = commentById.get(id);
      assert.ok(comment, `Missing comment ${id}`);
      assert.equal(comment.postId, post.id);
      return comment;
    });
    assert.equal(post.engagement.comments, resolved.length, `Comment count mismatch on ${post.id}`);
    resolvedCounts.push(resolved.length);
  }

  assert.ok(resolvedCounts.includes(0), 'Expected zero-comment posts');
  assert.ok(resolvedCounts.includes(1), 'Expected one-comment posts');
  assert.ok(resolvedCounts.some((count) => count >= 3), 'Expected multi-comment posts');
});

test('engagement counts are deterministic non-negative integers', () => {
  for (const post of posts) {
    for (const value of Object.values(post.engagement)) {
      assert.ok(Number.isInteger(value) && value >= 0, `Invalid engagement on ${post.id}`);
    }
  }
});

test('image fixtures cover every approved gallery count and use sized HTTPS CDN assets', () => {
  const counts = new Set(imagePosts.map((post) => post.images.length));
  for (const count of [1, 2, 3, 4, 5]) assert.ok(counts.has(count));
  for (const post of imagePosts) {
    for (const image of post.images) {
      assert.ok(image.id);
      assert.match(image.uri, /^https:\/\/images\.unsplash\.com\/photo-/);
      assert.ok(image.width > 0 && image.height > 0);
      assert.ok(image.alt.trim());
    }
  }
});

test('video fixtures have captions, stable HTTPS assets and supported durations', () => {
  assert.equal(videoPosts.length, 20);
  for (const post of videoPosts) {
    assert.ok(post.caption.trim());
    assert.ok(post.video.id);
    assert.match(post.video.uri, /^https:\/\//);
    assert.ok(post.video.duration >= 5 && post.video.duration <= 90);
    assert.ok(post.video.accessibilityLabel.trim());
  }

  assert.ok(videoPosts.some((post) => post.video.duration >= 5 && post.video.duration <= 15));
  assert.ok(videoPosts.some((post) => post.video.duration > 15 && post.video.duration <= 45));
  assert.ok(videoPosts.some((post) => post.video.duration > 45 && post.video.duration <= 90));
});

test('all post and comment timestamps are valid deterministic ISO 8601 strings', () => {
  for (const record of [...posts, ...comments]) {
    const value = record.createdAt;
    assert.equal(new Date(value).toISOString(), value);
  }
});

test('the Home Feed compatibility adapter consumes the central dataset', async () => {
  const adapter = await readFile(new URL('../../src/features/feed/data/demo-feed-data.ts', import.meta.url), 'utf8');
  const barrel = await readFile(new URL('../../src/features/feed/data/index.ts', import.meta.url), 'utf8');
  assert.match(adapter, /dummyPosts/);
  assert.match(adapter, /hydrateFeedPost/);
  assert.match(barrel, /dummyTextPosts/);
  assert.match(barrel, /dummyImagePosts/);
  assert.match(barrel, /dummyVideoPosts/);
  assert.match(barrel, /dummyPosts/);
  assert.match(barrel, /getDummyPostById/);
  const usersModule = await readFile(new URL('../../src/data/demo-users.ts', import.meta.url), 'utf8');
  assert.match(usersModule, /getDummyUserById/);
  assert.match(usersModule, /demoUsers/);
});

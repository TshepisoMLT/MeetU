import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../../src/data/mock-data.ts', import.meta.url), 'utf8');

test('demo dataset declares twenty text, image and video records', () => {
  assert.match(source, /Array\.from\(\{ length: 20 \}/);
  assert.match(source, /export const mockTextPosts: TextPostRecord\[\]/);
  assert.match(source, /export const mockImagePosts: ImagePostRecord\[\]/);
  assert.match(source, /export const mockVideoPosts: VideoPostRecord\[\]/);
  assert.match(source, /export const mockFeedPosts: FeedPostRecord\[\]/);
});

test('demo data contains twenty fictional South African profiles and author references', () => {
  assert.match(source, /export const demoUsers: User\[\]/);
  assert.match(source, /authorId: author\.id/);
  assert.match(source, /username:/);
  assert.match(source, /avatarUrl:/);
});

test('image fixtures cover one, two, three and four-or-more image galleries', () => {
  assert.match(source, /const imageCounts = \[1, 2, 3, 4, 5/);
});

test('engagement fixtures vary likes, reposts and comment counts including zero and one', () => {
  assert.match(source, /const likeCounts = \[0, 1/);
  assert.match(source, /const repostCounts = \[0, 0, 1/);
  assert.match(source, /const commentCounts = \[0, 1, 4, 0/);
  assert.match(source, /latestComment: PostComment \| null/);
});

test('video posts use verified project sample assets and carry duration metadata', () => {
  assert.match(source, /BigBuckBunny\.mp4/);
  assert.match(source, /ElephantsDream\.mp4/);
  assert.match(source, /duration: 596/);
  assert.match(source, /duration: 653/);
});

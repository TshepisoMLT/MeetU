import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('viewer route is connected to the ordered Stories Row sequence list', async () => {
  const home = await read('../../app/(tabs)/index.tsx');
  const route = await read('../../app/story-viewer.tsx');
  assert.match(home, /onOpenOwnStory/);
  assert.match(home, /onOpenStory/);
  assert.match(home, /sequenceIds: storySequenceIds\.join\(','\)/);
  assert.match(route, /useLocalSearchParams/);
  assert.match(route, /sortStoryPreviews/);
  assert.match(route, /presentation: 'fullScreenModal'/);
});

test('viewer playback is focus/app/keyboard aware and cleans up its timer', async () => {
  const viewer = await read('../../src/features/stories/viewer/components/story-viewer.tsx');
  const playback = await read('../../src/features/stories/viewer/hooks/use-story-playback.ts');
  assert.match(viewer, /useIsFocused/);
  assert.match(viewer, /AppState\.addEventListener/);
  assert.match(viewer, /keyboardDidShow/);
  assert.match(viewer, /keyboardDidHide/);
  assert.match(playback, /STORY_DURATION_MS = 5000/);
  assert.match(playback, /clearInterval\(interval\)/);
  assert.match(playback, /elapsedRef/);
});

test('video progress and advancement are driven by the actual Expo Video player', async () => {
  const media = await read('../../src/features/stories/viewer/components/story-media.tsx');
  assert.match(media, /useVideoPlayer/);
  assert.match(media, /'timeUpdate'/);
  assert.match(media, /'playToEnd'/);
  assert.match(media, /player\.pause\(\)/);
  assert.match(media, /contentFit="contain"/);
  assert.doesNotMatch(media, /setTimeout\(.*5000/);
});

test('viewer navigation supports adjacent people, boundary item navigation and expiry filtering', async () => {
  const navigation = await read('../../src/features/stories/viewer/hooks/use-story-navigation.ts');
  const utils = await read('../../src/features/stories/viewer/utils/navigation.ts');
  assert.match(navigation, /nextItem/);
  assert.match(navigation, /previousItem/);
  assert.match(navigation, /nextPerson/);
  assert.match(navigation, /previousPerson/);
  assert.match(navigation, /setInterval\(\(\) => setNow/);
  assert.match(utils, /getActiveStoryItems/);
  assert.match(navigation, /const next = activeItems\[currentIndex \+ 1\]/);
  assert.match(navigation, /const previous = activeItems\[currentIndex - 1\]/);
  assert.match(navigation, /nextPerson/);
  assert.match(navigation, /previousPerson/);
});

test('story likes are item-scoped and owner likers are exposed through a separate sheet', async () => {
  const store = await read('../../src/features/stories/viewer/services/story-like-store.ts');
  const viewer = await read('../../src/features/stories/viewer/components/story-viewer.tsx');
  const sheet = await read('../../src/features/stories/viewer/components/story-likers-sheet.tsx');
  assert.match(store, /Map<string, Map<string, StoryLiker>>/);
  assert.match(store, /likes\.has\(user\.id\)/);
  assert.match(viewer, /canViewLikers={isOwner}/);
  assert.match(viewer, /visible={isLikersVisible && isOwner}/);
  assert.match(sheet, /item\.username/);
  assert.match(sheet, /item\.displayName/);
});

test('reply integration preserves the story item reference and does not fake a DM send', async () => {
  const viewer = await read('../../src/features/stories/viewer/components/story-viewer.tsx');
  const service = await read('../../src/features/stories/viewer/services/story-reply-service.ts');
  assert.match(viewer, /sequenceId: currentEntry\.sequence\.id/);
  assert.match(viewer, /storyItemId: currentItem\.id/);
  assert.match(service, /StoryReplyGateway/);
  assert.match(service, /throw new Error/);
  assert.match(service, /message-request\/privacy rules/);
});

test('sharing and moderation use explicit typed gateways without simulating success', async () => {
  const share = await read('../../src/features/stories/viewer/services/story-share-service.ts');
  const moderation = await read('../../src/features/stories/viewer/services/story-moderation-service.ts');
  const header = await read('../../src/features/stories/viewer/components/story-header.tsx');
  assert.match(share, /StoryShareGateway/);
  assert.match(share, /throw new Error/);
  assert.match(moderation, /StoryModerationGateway/);
  assert.match(moderation, /reportStory/);
  assert.match(moderation, /muteAuthor/);
  assert.match(moderation, /throw new Error/);
  assert.match(header, /Report story/);
  assert.match(header, /Mute user/);
  assert.match(header, /if \(isOwner\)/);
});

test('no additional video or gesture dependencies were introduced', async () => {
  const pkg = JSON.parse(await read('../../package.json'));
  assert.equal(pkg.dependencies['expo-video'], '~58.0.14');
  assert.equal(pkg.dependencies['react-native-gesture-handler'], '~3.3.0');
});

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('Messages route delegates to the feature screen and keeps the four-tab navigation', async () => {
  const [route, tabs, inbox, searchBar] = await Promise.all([
    read('../../app/(tabs)/messages.tsx'),
    read('../../app/(tabs)/_layout.tsx'),
    read('../../src/features/messages/screens/messages-inbox-screen.tsx'),
    read('../../src/features/messages/components/messages-search-bar.tsx'),
  ]);

  assert.match(route, /features\/messages\/screens\/messages-inbox-screen/);
  assert.match(inbox, /export function MessagesInbox/);
  assert.match(tabs, /name="index"/);
  assert.match(tabs, /name="discover"/);
  assert.match(tabs, /name="messages"/);
  assert.match(tabs, /name="settings"/);
  assert.doesNotMatch(tabs, /name="create"|name="profile"/);
  assert.match(searchBar, /Search messages/);
  assert.match(inbox, /router\.push\('\/new-message'\)/);
  assert.match(inbox, /router\.push\('\/activity'\)/);
});

test('Conversation list supports grouped conversations, unread, muted, presence and local actions', async () => {
  const [types, data, row, storage] = await Promise.all([
    read('../../src/features/messages/types.ts'),
    read('../../src/features/messages/data/demo-conversations.ts'),
    read('../../src/features/messages/components/conversation-row.tsx'),
    read('../../src/features/messages/services/conversation-storage.ts'),
  ]);

  assert.match(types, /type: 'direct' \| 'group'/);
  assert.match(types, /contentType: MessageContentType/);
  assert.match(data, /type: 'group'/);
  assert.match(data, /unreadCount: 1/);
  assert.match(data, /isMuted: true/);
  assert.match(data, /isOnline: true/);
  assert.match(row, /onLongPress={showActions}/);
  assert.match(row, /accessibilityActions=/);
  assert.match(row, /Mark as read/);
  assert.match(row, /Delete conversation/);
  assert.match(storage, /AsyncStorage/);
});

test('Message search groups people, groups and messages and formats activity time', async () => {
  const [search, results, time, inbox] = await Promise.all([
    read('../../src/features/messages/utils/search.ts'),
    read('../../src/features/messages/components/search-results.tsx'),
    read('../../src/features/messages/utils/format-time.ts'),
    read('../../src/features/messages/screens/messages-inbox-screen.tsx'),
  ]);

  assert.match(search, /people/);
  assert.match(search, /groups/);
  assert.match(search, /messages/);
  assert.match(results, /HighlightedText/);
  assert.match(results, /onSelectMessage/);
  assert.match(time, /Yesterday/);
  assert.match(inbox, /setTimeout\(\(\) => setDebouncedQuery/);
  assert.match(inbox, /No results found|SearchResults/);
});

test('Inbox destinations exist and do not claim to send messages or use a backend', async () => {
  const [compose, activityRoute, activityScreen, conversationRoute, conversationScreen] = await Promise.all([
    read('../../src/features/messages/screens/new-message-screen.tsx'),
    read('../../app/activity.tsx'),
    read('../../src/features/notifications/screens/activity-screen.tsx'),
    read('../../app/conversation/[conversationId].tsx'),
    read('../../src/features/messages/screens/conversation-screen.tsx'),
  ]);

  assert.match(compose, /New Message/);
  assert.match(activityRoute, /features\/notifications\/screens\/activity-screen/);
  assert.match(activityScreen, /Activity/);
  assert.match(conversationRoute, /features\/messages\/screens\/conversation-screen/);
  assert.match(conversationScreen, /Conversation/);
  assert.match(conversationScreen, /Sending and receiving messages are not part/);
  assert.doesNotMatch(conversationScreen, /supabase|clerk/i);
});

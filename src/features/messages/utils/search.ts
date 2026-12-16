import type { Conversation, MessagesSearchResults } from '../types';
import type { User } from '@/types/models';

export function searchMessages(
  query: string,
  conversations: Conversation[],
  users: User[],
): MessagesSearchResults {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return { people: [], groups: [], messages: [] };

  const people = users
    .filter((user) => `${user.displayName} ${user.username}`.toLocaleLowerCase().includes(normalized))
    .map((user) => ({
      kind: 'person' as const,
      id: user.id,
      user,
      conversationId: conversations.find(
        (conversation) => conversation.type === 'direct' && conversation.participant?.id === user.id,
      )?.id,
    }));

  const groups = conversations
    .filter((conversation) =>
      conversation.type === 'group' && conversation.title.toLocaleLowerCase().includes(normalized),
    )
    .map((conversation) => ({ kind: 'group' as const, id: conversation.id, conversation }));

  const messages = conversations
    .filter((conversation) =>
      `${conversation.lastMessage.text} ${conversation.lastMessage.senderName} ${conversation.title}`
        .toLocaleLowerCase().includes(normalized),
    )
    .map((conversation) => ({
      kind: 'message' as const,
      id: conversation.lastMessage.id,
      conversation,
      message: conversation.lastMessage,
    }));

  return { people, groups, messages };
}

import AsyncStorage from '@react-native-async-storage/async-storage';

import { demoConversations } from '../data/demo-conversations';
import type { Conversation, ConversationState } from '../types';

const STORAGE_KEY = 'meetu:messages:conversations:v1';

function sortByActivity(conversations: Conversation[]): Conversation[] {
  return [...conversations].sort(
    (a, b) => new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime(),
  );
}

export async function getConversations(): Promise<Conversation[]> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  if (!stored) return sortByActivity(demoConversations);

  try {
    const parsed = JSON.parse(stored) as ConversationState;
    if (!parsed || !Array.isArray(parsed.conversations)) {
      return sortByActivity(demoConversations);
    }
    return sortByActivity(parsed.conversations);
  } catch {
    return sortByActivity(demoConversations);
  }
}

export async function saveConversations(conversations: Conversation[]): Promise<void> {
  const state: ConversationState = {
    conversations: sortByActivity(conversations),
    updatedAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export async function updateConversation(
  conversationId: string,
  update: (conversation: Conversation) => Conversation,
): Promise<Conversation[]> {
  const conversations = await getConversations();
  const updated = conversations.map((conversation) =>
    conversation.id === conversationId ? update(conversation) : conversation,
  );
  await saveConversations(updated);
  return updated;
}

export async function deleteConversation(conversationId: string): Promise<Conversation[]> {
  const conversations = await getConversations();
  const updated = conversations.filter((conversation) => conversation.id !== conversationId);
  await saveConversations(updated);
  return updated;
}

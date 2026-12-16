import type { User } from '@/types/models';

export type MessageContentType = 'text' | 'image' | 'video' | 'shared-post';
export type DeliveryStatus = 'sent' | 'delivered' | 'failed';

export type LastMessage = {
  id: string;
  senderId: string;
  senderName: string;
  contentType: MessageContentType;
  text: string;
  createdAt: string;
  deliveryStatus: DeliveryStatus;
};

export type Conversation = {
  id: string;
  type: 'direct' | 'group';
  title: string;
  participant?: User;
  participantIds: string[];
  groupAvatarUrls?: string[];
  lastMessage: LastMessage;
  unreadCount: number;
  isMuted: boolean;
  isOnline: boolean;
  presenceVisible: boolean;
};

export type ConversationState = {
  conversations: Conversation[];
  updatedAt: string;
};

export type PeopleSearchResult = {
  kind: 'person';
  id: string;
  user: User;
  conversationId?: string;
};

export type GroupSearchResult = {
  kind: 'group';
  id: string;
  conversation: Conversation;
};

export type MessageSearchResult = {
  kind: 'message';
  id: string;
  conversation: Conversation;
  message: LastMessage;
};

export type MessagesSearchResults = {
  people: PeopleSearchResult[];
  groups: GroupSearchResult[];
  messages: MessageSearchResult[];
};

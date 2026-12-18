import { Bell, Edit3, MessageCircle, RefreshCw } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { demoUsers } from '@/data/demo-users';
import { dimensions, typography, useTheme } from '@/theme';

import { useConversations } from '../hooks/use-conversations';
import {
  deleteConversation,
  updateConversation,
} from '../services/conversation-storage';
import { searchMessages } from '../utils/search';
import type { Conversation } from '../types';
import { ConversationRow } from '../components/conversation-row';
import { MessagesSearchBar } from '../components/messages-search-bar';
import { SearchResults } from '../components/search-results';

function ConversationSkeleton() {
  const { theme } = useTheme();
  return (
    <View className="min-h-[112px] flex-row items-center gap-4 px-4">
      <View className="h-14 w-14 rounded-full" style={{ backgroundColor: theme.colors.surfaceElevated }} />
      <View className="flex-1 gap-3">
        <View className="h-4 w-2/5 rounded" style={{ backgroundColor: theme.colors.surfaceElevated }} />
        <View className="h-3 w-4/5 rounded" style={{ backgroundColor: theme.colors.surfaceElevated }} />
      </View>
    </View>
  );
}

export function MessagesInbox() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { conversations, isLoading, error, retry, replaceConversations } = useConversations();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => clearTimeout(timeout);
  }, [query]);

  const results = useMemo(
    () => searchMessages(debouncedQuery, conversations, demoUsers),
    [conversations, debouncedQuery],
  );
  const isSearching = query.trim().length > 0;

  const persistUpdate = async (
    conversationId: string,
    update: (conversation: Conversation) => Conversation,
  ) => {
    try {
      const next = await updateConversation(conversationId, update);
      replaceConversations(next);
    } catch {
      Alert.alert('Unable to update conversation', 'Your change could not be saved on this device. Please try again.');
    }
  };

  const handleMarkRead = (conversation: Conversation) => {
    void persistUpdate(conversation.id, (current) => ({
      ...current,
      unreadCount: current.unreadCount > 0 ? 0 : 1,
    }));
  };

  const handleToggleMute = (conversation: Conversation) => {
    void persistUpdate(conversation.id, (current) => ({ ...current, isMuted: !current.isMuted }));
  };

  const handleDelete = (conversation: Conversation) => {
    Alert.alert(
      'Delete conversation?',
      `This removes “${conversation.title}” from this device. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void deleteConversation(conversation.id)
              .then(replaceConversations)
              .catch(() => Alert.alert('Unable to delete conversation', 'Please try again.'));
          },
        },
      ],
    );
  };

  const openConversation = (conversationId: string, messageId?: string) => {
    const selected = conversations.find((conversation) => conversation.id === conversationId);
    if (selected?.unreadCount) {
      void persistUpdate(conversationId, (conversation) => ({ ...conversation, unreadCount: 0 }));
    }
    router.push({
      pathname: '/conversation/[conversationId]',
      params: { conversationId, ...(messageId ? { messageId } : {}) },
    });
  };

  const renderConversation = ({ item, index }: { item: Conversation; index: number }) => (
    <ConversationRow
      conversation={item}
      isLast={index === conversations.length - 1}
      onPress={() => openConversation(item.id)}
      onMarkRead={() => handleMarkRead(item)}
      onToggleMute={() => handleToggleMute(item)}
      onDelete={() => handleDelete(item)}
    />
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: colors.background }}>
      <View className="gap-5 px-4 pb-5 pt-3">
        <View className="min-h-12 flex-row items-center justify-between">
          <Text
            accessibilityRole="header"
            className="text-[32px]"
            style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.bold, lineHeight: 40 }}>
            Messages
          </Text>
          <View className="flex-row items-center gap-3">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Compose new message"
              onPress={() => router.push('/new-message')}
              className="h-11 w-11 items-center justify-center rounded-full active:opacity-70">
              <Edit3 size={dimensions.headerIcon} color={colors.icon} strokeWidth={2} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open activity notifications"
              onPress={() => router.push('/activity')}
              className="relative h-11 w-11 items-center justify-center rounded-full active:opacity-70">
              <Bell size={dimensions.headerIcon} color={colors.icon} strokeWidth={2} />
              {conversations.some((conversation) => conversation.unreadCount > 0) ? (
                <View
                  accessibilityLabel="Unread activity"
                  className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: colors.notificationIndicator }}
                />
              ) : null}
            </Pressable>
          </View>
        </View>
        <MessagesSearchBar value={query} onChangeText={setQuery} onClear={() => setQuery('')} />
      </View>

      {isSearching ? (
        isLoading && conversations.length === 0 ? (
          <View className="flex-1 pt-2">
            {Array.from({ length: 5 }, (_, index) => <ConversationSkeleton key={index} />)}
          </View>
        ) : (
          <SearchResults
            query={debouncedQuery || query}
            results={results}
            onSelectPerson={(userId, conversationId) => {
              if (conversationId) openConversation(conversationId);
              else router.push({ pathname: '/new-message', params: { userId } });
            }}
            onSelectGroup={openConversation}
            onSelectMessage={openConversation}
          />
        )
      ) : isLoading && conversations.length === 0 ? (
        <View className="flex-1 pt-2">
          {Array.from({ length: 6 }, (_, index) => <ConversationSkeleton key={index} />)}
        </View>
      ) : error && conversations.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <RefreshCw size={28} color={colors.textSecondary} />
          <Text className="mt-4 text-center text-[16px]" style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>
            Could not load messages
          </Text>
          <Text className="mt-1 text-center text-[14px]" style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
            {error}
          </Text>
          <Pressable accessibilityRole="button" onPress={retry} className="mt-4 min-h-11 justify-center rounded-full px-5" style={{ backgroundColor: colors.textPrimary }}>
            <Text style={{ color: colors.background, fontFamily: typography.fontFamily.semibold }}>Try again</Text>
          </Pressable>
        </View>
      ) : conversations.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <View className="h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: colors.surfaceElevated }}>
            <MessageCircle size={28} color={colors.icon} />
          </View>
          <Text className="mt-4 text-center text-[18px]" style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>
            Your inbox is quiet
          </Text>
          <Text className="mt-1 text-center text-[14px]" style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
            Start a conversation and stay connected with people on MeetU.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start messaging"
            onPress={() => router.push('/new-message')}
            className="mt-5 min-h-12 items-center justify-center rounded-full px-6"
            style={{ backgroundColor: colors.textPrimary }}>
            <Text style={{ color: colors.background, fontFamily: typography.fontFamily.semibold }}>Start messaging</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {error ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Retry loading conversations" onPress={retry} className="mx-4 mb-2 rounded-lg px-3 py-2" style={{ backgroundColor: colors.surfaceElevated }}>
              <Text className="text-[13px]" style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.medium }}>
                {error} Tap to retry.
              </Text>
            </Pressable>
          ) : null}
          <FlatList
          className="flex-1"
          data={conversations}
          renderItem={renderConversation}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerClassName="pb-4"
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={7}
          />
        </>
      )}
    </SafeAreaView>
  );
}

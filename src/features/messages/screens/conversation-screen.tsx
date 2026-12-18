import { ArrowLeft, UsersRound } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { demoUsers } from '@/data/demo-users';
import { getConversations } from '@/features/messages/services/conversation-storage';
import type { Conversation } from '@/features/messages/types';
import { typography, useTheme } from '@/theme';

export default function ConversationScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { conversationId, userId, messageId } = useLocalSearchParams<{
    conversationId: string;
    userId?: string;
    messageId?: string;
  }>();
  const [conversation, setConversation] = useState<Conversation | undefined>();

  useEffect(() => {
    let active = true;
    getConversations().then((items) => {
      if (active) setConversation(items.find((item) => item.id === conversationId));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [conversationId]);

  const person = demoUsers.find((user) => user.id === userId);
  const title = conversation?.title ?? person?.displayName ?? 'Conversation';
  const selectedMessage = conversation && conversation.lastMessage.id === messageId ? conversation.lastMessage : undefined;
  const preview = selectedMessage?.text ?? conversation?.lastMessage.text;

  return (
    <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: colors.background }}>
      <View className="min-h-14 flex-row items-center gap-3 border-b px-3" style={{ borderBottomColor: colors.divider }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back to messages" onPress={() => router.back()} className="h-11 w-11 items-center justify-center">
          <ArrowLeft size={23} color={colors.icon} />
        </Pressable>
        {conversation?.participant?.avatarUrl || person?.avatarUrl ? (
          <Image source={{ uri: conversation?.participant?.avatarUrl ?? person?.avatarUrl ?? '' }} className="h-9 w-9 rounded-full" />
        ) : (
          <View className="h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: colors.surfaceElevated }}>
            <UsersRound size={19} color={colors.icon} />
          </View>
        )}
        <Text numberOfLines={1} className="flex-1 text-[17px]" style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>
          {title}
        </Text>
      </View>
      <View className="flex-1 items-center justify-center px-8">
        <Text className="text-center text-[16px]" style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>
          Conversation
        </Text>
        <Text className="mt-2 text-center text-[14px]" style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
          {preview ?? 'This conversation is ready to be connected to the messaging experience.'}
        </Text>
        {messageId ? (
          <Text className="mt-2 text-center text-[12px]" style={{ color: colors.textMuted, fontFamily: typography.fontFamily.regular }}>
            Matching message
          </Text>
        ) : null}
        <Text className="mt-5 text-center text-[12px]" style={{ color: colors.textMuted, fontFamily: typography.fontFamily.regular }}>
          Sending and receiving messages are not part of this inbox-only implementation.
        </Text>
      </View>
    </SafeAreaView>
  );
}

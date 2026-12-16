import { AlertCircle, MoreVertical, VolumeX } from 'lucide-react-native';
import { Alert, Pressable, Text, View } from 'react-native';

import { typography, useTheme } from '@/theme';

import { formatConversationTime } from '../utils/format-time';
import type { Conversation } from '../types';
import { ConversationAvatar } from './conversation-avatar';

type ConversationRowProps = {
  conversation: Conversation;
  isLast: boolean;
  onPress: () => void;
  onMarkRead: () => void;
  onToggleMute: () => void;
  onDelete: () => void;
};

function getPreview(conversation: Conversation): string {
  const { lastMessage } = conversation;
  const content = lastMessage.deliveryStatus === 'failed'
    ? 'Failed to send'
    : lastMessage.contentType === 'image'
      ? 'Sent you a photo'
      : lastMessage.contentType === 'video'
        ? 'Sent you a video'
        : lastMessage.contentType === 'shared-post'
          ? 'Shared a post'
          : lastMessage.text;

  return conversation.type === 'group' ? `${lastMessage.senderName}: ${content}` : content;
}

export function ConversationRow({
  conversation,
  isLast,
  onPress,
  onMarkRead,
  onToggleMute,
  onDelete,
}: ConversationRowProps) {
  const { theme } = useTheme();
  const { colors } = theme;
  const unread = conversation.unreadCount > 0;

  const showActions = () => {
    Alert.alert(conversation.title, 'Conversation options', [
      {
        text: unread ? 'Mark as read' : 'Mark as unread',
        onPress: onMarkRead,
      },
      {
        text: conversation.isMuted ? 'Unmute' : 'Mute',
        onPress: onToggleMute,
      },
      { text: 'Delete conversation', style: 'destructive', onPress: onDelete },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${conversation.title}. ${getPreview(conversation)}. ${formatConversationTime(conversation.lastMessage.createdAt)}${unread ? '. Unread' : ''}${conversation.isMuted ? '. Muted' : ''}`}
      accessibilityHint="Opens conversation. Use conversation actions for read, mute and delete options."
      accessibilityActions={[{ name: 'more', label: 'Conversation options' }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'more') showActions();
      }}
      onLongPress={showActions}
      onPress={onPress}
      className={`min-h-[112px] flex-row items-center gap-4 px-4 py-4 active:opacity-70 ${isLast ? '' : 'border-b'}`}
      style={!isLast ? { borderBottomColor: colors.divider } : undefined}>
      <ConversationAvatar conversation={conversation} />
      <View className="min-w-0 flex-1 flex-row items-center">
        <View className="min-w-0 flex-1 gap-1">
          <Text
            numberOfLines={1}
            className="text-[16px]"
            style={{
              color: colors.textPrimary,
              fontFamily: unread ? typography.fontFamily.bold : typography.fontFamily.semibold,
            }}>
            {conversation.title}
          </Text>
          <View className="min-w-0 flex-row items-center gap-1.5">
            {conversation.lastMessage.deliveryStatus === 'failed' ? (
              <AlertCircle size={14} color={colors.textSecondary} />
            ) : null}
            <Text
              numberOfLines={1}
              className="min-w-0 flex-1 text-[14px]"
              style={{
                color: colors.textSecondary,
                fontFamily: unread ? typography.fontFamily.medium : typography.fontFamily.regular,
              }}>
              {getPreview(conversation)}
            </Text>
            {conversation.isMuted ? <VolumeX size={14} color={colors.textMuted} /> : null}
          </View>
        </View>
        <View className="ml-2 min-w-[62px] items-end self-stretch justify-between py-0.5">
          <Text
            numberOfLines={1}
            className="text-[12px]"
            style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
            {formatConversationTime(conversation.lastMessage.createdAt)}
          </Text>
          {unread ? (
            <View
              accessibilityLabel={`${conversation.unreadCount} unread message${conversation.unreadCount === 1 ? '' : 's'}`}
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: colors.textPrimary }}
            />
          ) : (
            <View className="h-2.5 w-2.5" />
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Conversation options for ${conversation.title}`}
          hitSlop={8}
          onPress={(event) => { event.stopPropagation(); showActions(); }}
          className="ml-1 h-11 w-7 items-center justify-center">
          <MoreVertical size={18} color={colors.textMuted} />
        </Pressable>
      </View>
    </Pressable>
  );
}

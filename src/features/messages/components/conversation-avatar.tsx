import { UserRound, UsersRound } from 'lucide-react-native';
import { Image, View } from 'react-native';

import { dimensions, useTheme } from '@/theme';

import type { Conversation } from '../types';

type ConversationAvatarProps = {
  conversation: Conversation;
};

export function ConversationAvatar({ conversation }: ConversationAvatarProps) {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <View className="relative h-14 w-14 shrink-0">
      <View
        className="h-14 w-14 items-center justify-center overflow-hidden rounded-full"
        style={{ backgroundColor: colors.surfaceElevated }}>
        {conversation.type === 'direct' && conversation.participant?.avatarUrl ? (
          <Image
            source={{ uri: conversation.participant.avatarUrl }}
            accessibilityLabel={`${conversation.title}'s profile picture`}
            className="h-14 w-14"
            resizeMode="cover"
          />
        ) : conversation.type === 'group' && conversation.groupAvatarUrls?.length ? (
          <View className="h-14 w-14 flex-row flex-wrap">
            {conversation.groupAvatarUrls.slice(0, 4).map((uri) => (
              <Image key={uri} source={{ uri }} className="h-7 w-7" resizeMode="cover" />
            ))}
          </View>
        ) : conversation.type === 'group' ? (
          <UsersRound size={dimensions.iconLg + 5} color={colors.textSecondary} strokeWidth={1.8} />
        ) : (
          <UserRound size={dimensions.iconLg + 5} color={colors.textSecondary} strokeWidth={1.8} />
        )}
      </View>
      {conversation.type === 'direct' && conversation.isOnline && conversation.presenceVisible ? (
        <View
          accessibilityLabel="Online"
          className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2"
          style={{ backgroundColor: colors.presenceOnline, borderColor: colors.background }}
        />
      ) : null}
    </View>
  );
}

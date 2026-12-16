import { UsersRound } from 'lucide-react-native';
import { Image, Pressable, ScrollView, Text, View, type StyleProp, type TextStyle } from 'react-native';

import { typography, useTheme } from '@/theme';

import type { MessagesSearchResults } from '../types';
import { formatConversationTime } from '../utils/format-time';

type SearchResultsProps = {
  query: string;
  results: MessagesSearchResults;
  onSelectPerson: (userId: string, conversationId?: string) => void;
  onSelectGroup: (conversationId: string) => void;
  onSelectMessage: (conversationId: string, messageId: string) => void;
};

function HighlightedText({ text, query, style }: { text: string; query: string; style: StyleProp<TextStyle> }) {
  const normalized = query.trim();
  if (!normalized) return <Text style={style}>{text}</Text>;
  const matchIndex = text.toLocaleLowerCase().indexOf(normalized.toLocaleLowerCase());
  if (matchIndex < 0) return <Text style={style}>{text}</Text>;

  const before = text.slice(0, matchIndex);
  const match = text.slice(matchIndex, matchIndex + normalized.length);
  const after = text.slice(matchIndex + normalized.length);

  return (
    <Text style={style}>
      {before}
      <Text style={{ fontFamily: typography.fontFamily.bold }}>{match}</Text>
      {after}
    </Text>
  );
}

export function SearchResults({
  query,
  results,
  onSelectPerson,
  onSelectGroup,
  onSelectMessage,
}: SearchResultsProps) {
  const { theme } = useTheme();
  const { colors } = theme;
  const total = results.people.length + results.groups.length + results.messages.length;

  if (total === 0) {
    return (
      <View className="items-center px-6 py-12">
        <Text className="text-[16px]" style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>
          No results found
        </Text>
        <Text className="mt-1 text-center text-[14px]" style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
          Try searching for a person, group or message.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="gap-5 pb-6"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {results.people.length > 0 ? (
        <View className="gap-2">
          <Text className="px-4 text-[14px]" style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.semibold }}>People</Text>
          {results.people.map(({ id, user, conversationId }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`${user.displayName}, @${user.username}`}
              onPress={() => onSelectPerson(user.id, conversationId)}
              className="min-h-[68px] flex-row items-center gap-3 px-4 active:opacity-70">
              <View className="h-11 w-11 overflow-hidden rounded-full" style={{ backgroundColor: colors.surfaceElevated }}>
                {user.avatarUrl ? <Image source={{ uri: user.avatarUrl }} className="h-11 w-11" /> : null}
              </View>
              <View className="flex-1">
                <HighlightedText text={user.displayName} query={query} style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold, fontSize: 15 }} />
                <HighlightedText text={`@${user.username}`} query={query} style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular, fontSize: 13 }} />
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}

      {results.groups.length > 0 ? (
        <View className="gap-2">
          <Text className="px-4 text-[14px]" style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.semibold }}>Groups</Text>
          {results.groups.map(({ id, conversation }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={conversation.title}
              onPress={() => onSelectGroup(conversation.id)}
              className="min-h-[68px] flex-row items-center gap-3 px-4 active:opacity-70">
              <View className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: colors.surfaceElevated }}>
                <UsersRound size={21} color={colors.textSecondary} />
              </View>
              <HighlightedText text={conversation.title} query={query} style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold, fontSize: 15 }} />
            </Pressable>
          ))}
        </View>
      ) : null}

      {results.messages.length > 0 ? (
        <View className="gap-2">
          <Text className="px-4 text-[14px]" style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.semibold }}>Messages</Text>
          {results.messages.map(({ id, conversation, message }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`Message in ${conversation.title} from ${message.senderName}: ${message.text}`}
              onPress={() => onSelectMessage(conversation.id, message.id)}
              className="min-h-[72px] flex-row items-center gap-3 px-4 active:opacity-70">
              <View className="min-w-0 flex-1 gap-1">
                <Text numberOfLines={1} style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold, fontSize: 15 }}>{conversation.title}</Text>
                <HighlightedText text={`${message.senderName}: ${message.text}`} query={query} style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular, fontSize: 13 }} />
              </View>
              <Text style={{ color: colors.textMuted, fontFamily: typography.fontFamily.regular, fontSize: 12 }}>{formatConversationTime(message.createdAt)}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

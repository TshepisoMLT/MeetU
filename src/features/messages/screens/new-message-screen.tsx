import { ArrowLeft, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { demoUsers } from '@/data/demo-users';
import { typography, useTheme } from '@/theme';

export default function NewMessageScreen() {
  const { theme } = useTheme();
  const { colors } = theme;
  const { userId } = useLocalSearchParams<{ userId?: string }>();
  const selectedUser = demoUsers.find((user) => user.id === userId);
  const [query, setQuery] = useState(selectedUser?.displayName ?? '');
  const users = useMemo(
    () => demoUsers.filter((user) => `${user.displayName} ${user.username}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())),
    [query],
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: colors.background }}>
      <View className="flex-row items-center gap-3 px-4 pb-4 pt-3">
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} className="h-11 w-11 items-center justify-center">
          <ArrowLeft size={23} color={colors.icon} />
        </Pressable>
        <Text accessibilityRole="header" className="text-[24px]" style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.bold }}>
          New Message
        </Text>
      </View>
      <View className="mx-4 mb-4 h-12 flex-row items-center gap-3 rounded-full px-4" style={{ backgroundColor: colors.input }}>
        <Search size={19} color={colors.textSecondary} />
        <TextInput
          accessibilityLabel="Find people to message"
          className="flex-1 py-0 text-[15px]"
          placeholder="Search people"
          placeholderTextColor={colors.textSecondary}
          value={query}
          onChangeText={setQuery}
          style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.regular }}
        />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text className="px-4 pb-2 pt-2 text-[13px]" style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.semibold }}>
          PEOPLE
        </Text>
        {users.map((user) => (
          <Pressable
            key={user.id}
            accessibilityRole="button"
            accessibilityLabel={`Message ${user.displayName}`}
            onPress={() => router.push({ pathname: '/conversation/[conversationId]', params: { conversationId: `direct-${user.id}`, userId: user.id } })}
            className="min-h-[68px] flex-row items-center gap-3 px-4 active:opacity-70">
            <View className="h-11 w-11 overflow-hidden rounded-full" style={{ backgroundColor: colors.surfaceElevated }}>
              {user.avatarUrl ? <Image source={{ uri: user.avatarUrl }} className="h-11 w-11" /> : null}
            </View>
            <View className="flex-1">
              <Text style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold, fontSize: 15 }}>{user.displayName}</Text>
              <Text style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular, fontSize: 13 }}>@{user.username}</Text>
            </View>
          </Pressable>
        ))}
        {users.length === 0 ? (
          <Text className="px-5 py-8 text-center" style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
            No people found.
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

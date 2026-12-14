import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';

import { PostAvatar } from '@/components/post/post-avatar';
import { dimensions, typography, useTheme } from '@/theme';
import type { StoryLiker } from '../types';

type StoryLikersSheetProps = {
  visible: boolean;
  likers: StoryLiker[];
  onClose: () => void;
};

export function StoryLikersSheet({ visible, likers, onClose }: StoryLikersSheetProps) {
  const { theme } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end" style={{ backgroundColor: theme.colors.scrim }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Dismiss story likes" onPress={onClose} className="flex-1" />
        <SafeAreaView edges={['bottom']} className="rounded-t-3xl px-5 pt-4" style={{ maxHeight: '70%', backgroundColor: theme.colors.surface }}>
          <View className="mb-4 flex-row items-center justify-between">
            <Text style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.semibold, fontSize: typography.fontSize.title }}>Likes</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close likes" onPress={onClose} className="h-11 w-11 items-center justify-center">
              <X size={dimensions.iconLg} color={theme.colors.icon} />
            </Pressable>
          </View>
          <FlatList
            data={likers}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
              <Text className="py-8 text-center" style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
                No likes to show yet.
              </Text>
            }
            renderItem={({ item }) => (
              <View className="min-h-16 flex-row items-center py-2">
                <PostAvatar uri={item.avatarUrl} name={item.displayName} size={dimensions.avatarMd} />
                <View className="ml-3 flex-1">
                  <Text style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.medium }}>{item.displayName}</Text>
                  <Text style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.caption }}>@{item.username}</Text>
                </View>
              </View>
            )}
          />
        </SafeAreaView>
      </View>
    </Modal>
  );
}

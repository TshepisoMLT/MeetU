import { ScrollView, View } from 'react-native';

import { HomeHeader } from '@/components/navigation/home-header';
import { TextOnlyPost } from '@/components/post';
import { currentUser, mockTextPost } from '@/data/mock-data';
import { useTheme } from '@/theme';

export default function HomeScreen() {
  const { theme } = useTheme();

  return (
    <View className="flex-1" style={{ backgroundColor: theme.colors.background }}>
      <HomeHeader profileImageUri={currentUser.avatarUrl} />
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-3 pb-6 pt-2"
        contentContainerStyle={{ gap: theme.spacing.three }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <TextOnlyPost post={mockTextPost} currentUser={currentUser} />
      </ScrollView>
    </View>
  );
}

import { ScrollView, View } from 'react-native';

import { HomeHeader } from '@/components/navigation/home-header';
import { ImageOnlyPost, TextOnlyPost } from '@/components/post';
import { currentUser, mockImagePost, mockTextPost } from '@/data/mock-data';
import { useTheme } from '@/theme';

export default function HomeScreen() {
  const { theme } = useTheme();

  return (
    <View className="flex-1" style={{ backgroundColor: theme.colors.background }}>
      <HomeHeader />
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-6 pt-2"
        contentContainerStyle={{ gap: theme.spacing.three }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <TextOnlyPost post={mockTextPost} currentUser={currentUser} />
        <ImageOnlyPost post={mockImagePost} currentUser={currentUser} />
      </ScrollView>
    </View>
  );
}

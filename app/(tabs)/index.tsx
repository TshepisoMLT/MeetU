import { ScrollView, View } from 'react-native';

import { HomeHeader } from '@/components/navigation/home-header';
import { ImageOnlyPost, TextOnlyPost, VideoOnlyPost } from '@/components/post';
import { currentUser, mockFeedPosts, mockVideoPosts } from '@/data/mock-data';
import { pauseActiveVideoPlayback } from '@/features/feed/video-playback-registry';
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
        showsVerticalScrollIndicator={false}
        onScroll={pauseActiveVideoPlayback}>
        {mockFeedPosts.map((item) =>
          item.type === 'text' ? (
            <TextOnlyPost key={item.post.id} post={item.post} currentUser={currentUser} />
          ) : item.type === 'image' ? (
            <ImageOnlyPost key={item.post.id} post={item.post} currentUser={currentUser} />
          ) : (
            <VideoOnlyPost key={item.post.id} post={item.post} currentUser={currentUser} />
          ),
        )}
        {mockVideoPosts.length === 0 ? null : null}
      </ScrollView>
    </View>
  );
}

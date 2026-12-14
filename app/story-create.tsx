import { router, useLocalSearchParams } from 'expo-router';
import { Camera, Images, Type } from 'lucide-react-native';
import { Alert, Linking, Pressable, Text, View } from 'react-native';

import { appendStoryDraftItems } from '@/features/stories/creation/services/draft-storage';
import { pickStoryMedia } from '@/features/stories/creation/services/media-picker';
import { typography, useTheme } from '@/theme';

function EntryOption({ label, description, icon: Icon, onPress }: {
  label: string; description: string; icon: typeof Camera; onPress: () => void;
}) {
  const { theme } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}. ${description}`} onPress={onPress}
      className="min-h-16 flex-row items-center gap-4 rounded-2xl px-4 py-3"
      style={({ pressed }) => ({ backgroundColor: pressed ? theme.colors.surfaceElevated : theme.colors.surface })}>
      <View className="h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: theme.colors.background }}><Icon size={22} color={theme.colors.textPrimary} /></View>
      <View className="flex-1">
        <Text style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.semiBold }}>{label}</Text>
        <Text style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.caption }}>{description}</Text>
      </View>
    </Pressable>
  );
}

export default function StoryCreateScreen() {
  const { theme } = useTheme();
  const { returnToEditor } = useLocalSearchParams<{ returnToEditor?: string }>();
  const shouldReturnToEditor = returnToEditor === 'true';
  const openCamera = () => router.replace({ pathname: '/story-camera', params: { returnToEditor: shouldReturnToEditor ? 'true' : 'false' } });
  const openText = () => router.replace({ pathname: '/story-text', params: { returnToEditor: shouldReturnToEditor ? 'true' : 'false' } });

  const openGallery = async () => {
    const result = await pickStoryMedia();
    if (result.status === 'cancelled') return;
    if (result.status === 'denied') {
      Alert.alert('Gallery permission needed', result.canAskAgain
        ? 'MeetU needs access to selected photos and videos to create a story.'
        : 'Allow photo and video access in your device settings to select story media.',
      result.canAskAgain ? [{ text: 'OK' }] : [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open settings', onPress: () => { void Linking.openSettings(); } },
      ]);
      return;
    }
    if (result.status === 'error') { Alert.alert('Unable to select media', result.message); return; }
    try {
      await appendStoryDraftItems(result.items);
      if (shouldReturnToEditor) router.back();
      else router.replace('/story-editor');
    } catch (error) {
      Alert.alert('Unable to add media', error instanceof Error ? error.message : 'Please remove an item and try again.');
    }
  };

  return (
    <View className="flex-1 justify-end px-5 pb-8 pt-6" style={{ backgroundColor: theme.colors.background }}>
      <View className="mb-5 h-1 w-10 self-center rounded-full" style={{ backgroundColor: theme.colors.border }} />
      <Text className="mb-1 text-xl" style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.bold }}>Create a story</Text>
      <Text className="mb-5" style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.regular }}>Choose how you want to share a moment.</Text>
      <View className="gap-2">
        <EntryOption label="Camera" description="Capture a photo or record a video" icon={Camera} onPress={openCamera} />
        <EntryOption label="Gallery" description="Choose photos and videos from your device" icon={Images} onPress={openGallery} />
        <EntryOption label="Text Story" description="Share a thought with a simple text layout" icon={Type} onPress={openText} />
      </View>
      <Pressable accessibilityRole="button" onPress={() => router.back()} className="mt-4 min-h-11 items-center justify-center"><Text style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.medium }}>Close</Text></Pressable>
    </View>
  );
}

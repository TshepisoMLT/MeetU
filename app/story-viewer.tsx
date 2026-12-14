import { useEffect, useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { Image } from 'expo-image';
import { VideoView, useVideoPlayer } from 'expo-video';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { getLocalStorySequences } from '@/features/stories/creation/services/draft-storage';
import type { StorySequence, StoryItem } from '@/features/stories/types';
import { typography, useTheme } from '@/theme';

function StoryVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (instance) => { instance.loop = false; instance.play(); });
  return <VideoView player={player} contentFit="contain" nativeControls className="h-full w-full" />;
}

function StoryItemContent({ item }: { item: StoryItem }) {
  const { theme } = useTheme();
  if (item.type === 'image') return <Image source={{ uri: item.mediaUri }} contentFit="contain" className="h-full w-full" />;
  if (item.type === 'video') return <StoryVideo uri={item.mediaUri} />;
  return (
    <View className="h-full w-full items-center justify-center px-8" style={{ backgroundColor: theme.colors.surface }}>
      <Text className="text-3xl" style={{ color: theme.colors.textPrimary, textAlign: item.alignment, fontFamily: typography.fontFamily[item.textStyle] }}>{item.text}</Text>
    </View>
  );
}

export default function StoryViewerScreen() {
  const { theme } = useTheme();
  const { sequenceId } = useLocalSearchParams<{ sequenceId: string }>();
  const [sequence, setSequence] = useState<StorySequence | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let active = true;
    getLocalStorySequences<StorySequence>().then((sequences) => {
      if (!active) return;
      const found = sequences.find((entry) => entry.id === sequenceId);
      const now = Date.now();
      setSequence(found ? { ...found, items: found.items.filter((entry) => new Date(entry.expiresAt).getTime() > now) } : null);
    }).catch(() => { if (active) setSequence(null); });
    return () => { active = false; };
  }, [sequenceId]);

  const item = sequence?.items[index];
  const go = (next: number) => setIndex(Math.max(0, Math.min(next, (sequence?.items.length ?? 1) - 1)));

  if (!sequence || !item) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: theme.colors.background }}>
        <Text style={{ color: theme.colors.textSecondary }}>This story is unavailable on this device.</Text>
        <Pressable onPress={() => router.back()} className="mt-4 min-h-11 justify-center"><Text style={{ color: theme.colors.textPrimary }}>Close</Text></Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 items-center justify-center" style={{ backgroundColor: theme.colors.textPrimary }}>
      <View className="absolute left-4 right-4 top-14 z-10 flex-row gap-1">
        {sequence.items.map((entry, entryIndex) => <View key={entry.id} className="h-1 flex-1 rounded-full" style={{ backgroundColor: entryIndex <= index ? theme.colors.surface : theme.colors.textSecondary }} />)}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Close story" onPress={() => router.back()} className="absolute left-4 top-20 z-10 h-11 w-11 items-center justify-center"><ArrowLeft color={theme.colors.surface} size={22} /></Pressable>
      <StoryItemContent item={item} />
      {item.type !== 'text' ? item.textOverlays?.map((overlay) => (
        <View key={overlay.id} className="absolute" style={{ left: `${overlay.x}%`, top: `${overlay.y}%`, maxWidth: '85%' }}>
          <Text style={{ color: overlay.color === 'light' ? theme.colors.surface : theme.colors.textPrimary, textAlign: overlay.alignment, fontFamily: typography.fontFamily[overlay.style], textShadowColor: theme.colors.scrim, textShadowRadius: 5 }}>{overlay.text}</Text>
        </View>
      )) : null}
      <View className="absolute bottom-8 left-5 right-5 flex-row justify-between">
        <Pressable accessibilityRole="button" accessibilityLabel="Previous story item" disabled={index === 0} onPress={() => go(index - 1)} className="h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: theme.colors.scrim }}><ChevronLeft color={theme.colors.surface} size={24} /></Pressable>
        <Text className="self-center" style={{ color: theme.colors.surface, fontFamily: typography.fontFamily.medium }}>{index + 1} / {sequence.items.length}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next story item" disabled={index === sequence.items.length - 1} onPress={() => go(index + 1)} className="h-12 w-12 items-center justify-center rounded-full bg-white/20"><ChevronRight color={theme.colors.surface} size={24} /></Pressable>
      </View>
    </View>
  );
}

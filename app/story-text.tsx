import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { AlignCenter, AlignLeft, AlignRight, ArrowLeft } from 'lucide-react-native';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

import { appendStoryDraftItems, clearTextStoryDraft, getTextStoryDraft, saveTextStoryDraft } from '@/features/stories/creation/services/draft-storage';
import type { StoryDraftTextItem } from '@/features/stories/creation/types';
import type { StoryTextAlignment, StoryTextStyle } from '@/features/stories/types';
import { typography, useTheme } from '@/theme';

const layouts: StoryTextStyle[] = ['regular', 'medium', 'bold'];

export default function StoryTextScreen() {
  const { theme } = useTheme();
  const { returnToEditor } = useLocalSearchParams<{ returnToEditor?: string }>();
  const shouldReturnToEditor = returnToEditor === 'true';
  const [text, setText] = useState('');
  const [alignment, setAlignment] = useState<StoryTextAlignment>('center');
  const [textStyle, setTextStyle] = useState<StoryTextStyle>('bold');

  useEffect(() => {
    let active = true;
    getTextStoryDraft().then((draft) => {
      if (!active || !draft) return;
      setText(draft.text);
      setAlignment(draft.alignment);
      setTextStyle(draft.textStyle);
    });
    return () => { active = false; };
  }, []);

  const persistTextDraft = (next: { text: string; alignment: StoryTextAlignment; textStyle: StoryTextStyle }) => {
    void saveTextStoryDraft(next);
  };

  const continueToEditor = async () => {
    if (!text.trim()) { Alert.alert('Add some text', 'Write something before continuing.'); return; }
    const item: StoryDraftTextItem = {
      id: `text-story-${Date.now()}`, type: 'text', text: text.trim(),
      textStyle, alignment, caption: '', textOverlays: [],
    };
    try {
      await appendStoryDraftItems([item]);
      await clearTextStoryDraft();
      if (shouldReturnToEditor) router.back();
      else router.replace('/story-editor');
    } catch (error) {
      Alert.alert('Could not add text story', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  const fontFamily = typography.fontFamily[textStyle];

  return (
    <View className="flex-1 px-5 pb-8 pt-14" style={{ backgroundColor: theme.colors.background }}>
      <View className="mb-5 flex-row items-center justify-between">
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} className="h-11 w-11 items-center justify-center"><ArrowLeft color={theme.colors.textPrimary} size={22} /></Pressable>
        <Text style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>Text Story</Text>
        <Pressable accessibilityRole="button" onPress={continueToEditor} className="min-h-11 justify-center rounded-full px-4" style={{ backgroundColor: theme.colors.textPrimary }}>
          <Text style={{ color: theme.colors.surface, fontFamily: typography.fontFamily.semibold }}>Next</Text>
        </Pressable>
      </View>
      <View className="min-h-[280px] flex-1 items-center justify-center rounded-3xl p-6" style={{ backgroundColor: theme.colors.surface }}>
        <TextInput accessibilityLabel="Story text" multiline value={text}
          onChangeText={(value) => { setText(value); persistTextDraft({ text: value, alignment, textStyle }); }}
          placeholder="What’s on your mind?" placeholderTextColor={theme.colors.textMuted}
          textAlign={alignment} className="w-full text-2xl"
          style={{ color: theme.colors.textPrimary, fontFamily, minHeight: 180, textAlignVertical: 'center' }} maxLength={500} />
      </View>
      <Text className="mb-2 mt-5" style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.medium }}>Typography</Text>
      <View className="flex-row gap-2">
        {layouts.map((layout) => (
          <Pressable key={layout} accessibilityRole="button" accessibilityState={{ selected: textStyle === layout }}
            onPress={() => { setTextStyle(layout); persistTextDraft({ text, alignment, textStyle: layout }); }}
            className="flex-1 items-center justify-center rounded-xl py-3" style={{ backgroundColor: textStyle === layout ? theme.colors.textPrimary : theme.colors.surface }}>
            <Text style={{ color: textStyle === layout ? theme.colors.surface : theme.colors.textPrimary, fontFamily: typography.fontFamily[layout] }}>{layout[0].toUpperCase() + layout.slice(1)}</Text>
          </Pressable>
        ))}
      </View>
      <Text className="mb-2 mt-4" style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.medium }}>Alignment</Text>
      <View className="flex-row gap-2">
        {([{ value: 'left', Icon: AlignLeft }, { value: 'center', Icon: AlignCenter }, { value: 'right', Icon: AlignRight }] as const).map(({ value, Icon }) => (
          <Pressable key={value} accessibilityRole="button" accessibilityLabel={`${value} alignment`} accessibilityState={{ selected: alignment === value }}
            onPress={() => { setAlignment(value); persistTextDraft({ text, alignment: value, textStyle }); }}
            className="min-h-11 flex-1 items-center justify-center rounded-xl" style={{ backgroundColor: alignment === value ? theme.colors.textPrimary : theme.colors.surface }}>
            <Icon color={alignment === value ? theme.colors.surface : theme.colors.textPrimary} size={20} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

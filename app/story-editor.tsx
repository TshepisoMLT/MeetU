import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Plus, Trash2 } from 'lucide-react-native';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { useStoryDraft } from '@/features/stories/creation/hooks/use-story-draft';
import { clearStoryDraft } from '@/features/stories/creation/services/draft-storage';
import { saveStorySequenceLocally } from '@/features/stories/creation/services/story-publishing';
import type { StoryDraftItem } from '@/features/stories/creation/types';
import type { StoryTextAlignment, StoryTextOverlay, StoryTextStyle, StoryTextColor } from '@/features/stories/types';
import { currentUser } from '@/data/mock-data';
import { typography, useTheme } from '@/theme';

function StoryVideoPreview({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (instance) => { instance.loop = true; });
  return <VideoView player={player} contentFit="contain" nativeControls className="h-full w-full rounded-3xl" />;
}

function StoryTextOverlayPreview({ overlay }: { overlay: StoryTextOverlay }) {
  const { theme } = useTheme();
  return (
    <View className="absolute rounded-lg border border-dashed px-2 py-1"
      style={{ left: `${overlay.x}%`, top: `${overlay.y}%`, maxWidth: '85%', borderColor: theme.colors.surface }}>
      <Text style={{
        color: overlay.color === 'light' ? theme.colors.surface : theme.colors.textPrimary,
        textAlign: overlay.alignment,
        fontFamily: typography.fontFamily[overlay.style],
        textShadowColor: theme.colors.scrim,
        textShadowRadius: 5,
      }}>{overlay.text}</Text>
    </View>
  );
}

function StoryMediaPreview({ item, onEditText }: { item: StoryDraftItem; onEditText: (text: string) => void }) {
  const { theme } = useTheme();
  if (item.type === 'text') {
    return (
      <View className="flex-1 items-center justify-center rounded-3xl p-7" style={{ backgroundColor: theme.colors.surface }}>
        <TextInput accessibilityLabel="Edit text story" multiline value={item.text} onChangeText={onEditText}
          className="w-full text-2xl"
          style={{ color: theme.colors.textPrimary, textAlign: item.alignment, fontFamily: typography.fontFamily[item.textStyle], minHeight: 150, textAlignVertical: 'center' }} />
      </View>
    );
  }
  if (item.type === 'video') return <StoryVideoPreview uri={item.uri} />;
  return <Image source={{ uri: item.uri }} contentFit="contain" className="h-full w-full rounded-3xl" />;
}

export default function StoryEditorScreen() {
  const { theme } = useTheme();
  const { draft, isLoading, saveError, updateItem, removeItem, moveItem } = useStoryDraft();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [overlayDrafts, setOverlayDrafts] = useState<Record<string, string>>({});
  const [isPublishing, setIsPublishing] = useState(false);
  const selected = useMemo(() => draft?.items.find((item) => item.id === selectedId) ?? draft?.items[0] ?? null, [draft, selectedId]);
  const selectedIndex = draft?.items.findIndex((item) => item.id === selected?.id) ?? -1;
  const overlay = selected && selected.type !== 'text' ? selected.textOverlays[0] : undefined;
  const overlayText = selected && selected.type !== 'text'
    ? overlay?.text ?? overlayDrafts[selected.id] ?? ''
    : '';

  const discard = () => Alert.alert('Close story creation?', 'Your current draft will be removed.', [
    { text: 'Keep editing', style: 'cancel' },
    { text: 'Discard draft', style: 'destructive', onPress: async () => { await clearStoryDraft(true); router.replace('/'); } },
  ]);

  const addMedia = () => router.push({ pathname: '/story-create', params: { returnToEditor: 'true' } });

  const updateOverlay = async (overlayId: string, update: Partial<StoryTextOverlay>) => {
    if (!selected) return;
    await updateItem(selected.id, (item) => ({
      ...item,
      textOverlays: item.textOverlays.map((entry) => entry.id === overlayId ? { ...entry, ...update } : entry),
    }));
  };

  const handleOverlayTextChange = (value: string) => {
    if (!selected || selected.type === 'text') return;
    if (overlay) {
      void updateOverlay(overlay.id, { text: value });
    } else {
      setOverlayDrafts((current) => ({ ...current, [selected.id]: value }));
    }
  };

  const addOverlay = async () => {
    if (!selected || selected.type === 'text' || overlay || !overlayText.trim()) return;
    await updateItem(selected.id, (item) => ({
      ...item,
      textOverlays: [{
        id: `overlay-${Date.now()}`,
        text: overlayText.trim(),
        x: 50,
        y: 50,
        alignment: 'center',
        style: 'bold',
        color: 'light',
      }],
    }));
    setOverlayDrafts((current) => ({ ...current, [selected.id]: '' }));
  };

  const moveOverlay = (direction: 'up' | 'down' | 'left' | 'right') => {
    if (!overlay) return;
    const delta = 5;
    const next = {
      x: Math.max(5, Math.min(95, overlay.x + (direction === 'left' ? -delta : direction === 'right' ? delta : 0))),
      y: Math.max(5, Math.min(95, overlay.y + (direction === 'up' ? -delta : direction === 'down' ? delta : 0))),
    };
    void updateOverlay(overlay.id, next);
  };

  const updateTextStoryStyle = async (style: StoryTextStyle) => {
    if (!selected || selected.type !== 'text') return;
    await updateItem(selected.id, (item) => item.type === 'text' ? { ...item, textStyle: style } : item);
  };

  const updateTextStoryAlignment = async (alignment: StoryTextAlignment) => {
    if (!selected || selected.type !== 'text') return;
    await updateItem(selected.id, (item) => item.type === 'text' ? { ...item, alignment } : item);
  };

  const publish = async () => {
    if (!draft || isPublishing) return;
    setIsPublishing(true);
    try {
      await saveStorySequenceLocally(draft, currentUser.id);
      await clearStoryDraft();
      Alert.alert('Saved on this device', 'Your story sequence is saved locally for this development build. Account publishing will be enabled when MeetU backend storage and authentication are configured.', [
        { text: 'OK', onPress: () => router.replace('/') },
      ]);
    } catch (error) {
      Alert.alert('Could not save story', error instanceof Error ? error.message : 'Please try again. Your draft has been kept.');
    } finally {
      setIsPublishing(false);
    }
  };

  if (isLoading) {
    return <View className="flex-1 items-center justify-center" style={{ backgroundColor: theme.colors.background }}><Text style={{ color: theme.colors.textSecondary }}>Loading draft…</Text></View>;
  }

  if (!draft || draft.items.length === 0) {
    return (
      <View className="flex-1 items-center justify-center px-6" style={{ backgroundColor: theme.colors.background }}>
        <Text style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>Your story is empty</Text>
        <Pressable onPress={() => router.push({ pathname: '/story-create', params: { returnToEditor: 'true' } })} className="mt-4 min-h-11 justify-center">
          <Text style={{ color: theme.colors.textSecondary }}>Choose media</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 px-4 pb-6 pt-14" style={{ backgroundColor: theme.colors.background }}>
      <View className="mb-4 flex-row items-center justify-between">
        <Pressable accessibilityRole="button" accessibilityLabel="Close story editor" onPress={discard} className="h-11 w-11 items-center justify-center"><ArrowLeft color={theme.colors.textPrimary} size={22} /></Pressable>
        <Text style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>Edit Story</Text>
        <Pressable accessibilityRole="button" disabled={isPublishing} onPress={publish} className="min-h-11 justify-center rounded-full px-4" style={{ backgroundColor: theme.colors.textPrimary, opacity: isPublishing ? 0.5 : 1 }}>
          <Text style={{ color: theme.colors.surface, fontFamily: typography.fontFamily.semibold }}>{isPublishing ? 'Saving…' : 'Save'}</Text>
        </Pressable>
      </View>
      {saveError ? <Text accessibilityRole="alert" className="mb-2" style={{ color: theme.colors.textSecondary }}>{saveError}</Text> : null}
      <View className="flex-1 overflow-hidden rounded-3xl">
        {selected ? <StoryMediaPreview item={selected} onEditText={(text) => updateItem(selected.id, (item) => item.type === 'text' ? { ...item, text } : item)} /> : null}
        {selected?.type !== 'text' ? selected?.textOverlays.map((entry) => <StoryTextOverlayPreview key={entry.id} overlay={entry} />) : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-4 max-h-16" contentContainerClassName="items-center gap-2">
        {draft.items.map((item, index) => (
          <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: item.id === selected?.id }} onPress={() => setSelectedId(item.id)}
            className="h-14 min-w-14 items-center justify-center rounded-xl px-3" style={{ backgroundColor: item.id === selected?.id ? theme.colors.textPrimary : theme.colors.surface }}>
            <Text style={{ color: item.id === selected?.id ? theme.colors.surface : theme.colors.textPrimary, fontFamily: typography.fontFamily.medium }}>{index + 1} · {item.type}</Text>
          </Pressable>
        ))}
        <Pressable accessibilityRole="button" accessibilityLabel="Add more media" onPress={addMedia} className="h-14 w-14 items-center justify-center rounded-xl" style={{ backgroundColor: theme.colors.surface }}><Plus color={theme.colors.textPrimary} size={22} /></Pressable>
      </ScrollView>
      {selected ? (
        <View className="mt-3 gap-2">
          <View className="flex-row items-center justify-between">
            <Text style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.medium }}>Item {selectedIndex + 1} of {draft.items.length}</Text>
            <View className="flex-row gap-4">
              <Pressable accessibilityRole="button" accessibilityLabel="Move item earlier" disabled={selectedIndex <= 0} onPress={() => moveItem(selected.id, -1)}><ArrowUp color={theme.colors.textPrimary} size={20} /></Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Move item later" disabled={selectedIndex >= draft.items.length - 1} onPress={() => moveItem(selected.id, 1)}><ArrowDown color={theme.colors.textPrimary} size={20} /></Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Remove item" onPress={() => removeItem(selected.id)}><Trash2 color={theme.colors.textPrimary} size={20} /></Pressable>
            </View>
          </View>
          {selected.type === 'text' ? (
            <>
              <View className="flex-row gap-2">
                {(['regular', 'medium', 'bold'] as const).map((style) => (
                  <Pressable key={style} accessibilityRole="button" accessibilityState={{ selected: selected.textStyle === style }} onPress={() => updateTextStoryStyle(style)}
                    className="flex-1 items-center rounded-lg py-2" style={{ backgroundColor: selected.textStyle === style ? theme.colors.textPrimary : theme.colors.surface }}>
                    <Text style={{ color: selected.textStyle === style ? theme.colors.surface : theme.colors.textPrimary, fontFamily: typography.fontFamily[style] }}>{style}</Text>
                  </Pressable>
                ))}
              </View>
              <View className="flex-row gap-3">
                {([{ value: 'left', Icon: AlignLeft }, { value: 'center', Icon: AlignCenter }, { value: 'right', Icon: AlignRight }] as const).map(({ value, Icon }) => (
                  <Pressable key={value} accessibilityRole="button" accessibilityLabel={`${value} text alignment`} accessibilityState={{ selected: selected.alignment === value }} onPress={() => updateTextStoryAlignment(value)}>
                    <Icon color={selected.alignment === value ? theme.colors.textPrimary : theme.colors.textMuted} size={20} />
                  </Pressable>
                ))}
              </View>
            </>
          ) : (
            <>
              <View className="flex-row gap-2">
                <TextInput accessibilityLabel="Text overlay content" value={overlayText} onChangeText={handleOverlayTextChange}
                  placeholder="Add text overlay" placeholderTextColor={theme.colors.textMuted} className="min-h-11 flex-1 rounded-xl px-3"
                  style={{ backgroundColor: theme.colors.surface, color: theme.colors.textPrimary }} />
                {!overlay ? (
                  <Pressable accessibilityRole="button" onPress={addOverlay} className="min-h-11 justify-center rounded-xl px-4" style={{ backgroundColor: theme.colors.surface }}>
                    <Text style={{ color: theme.colors.textPrimary }}>Add</Text>
                  </Pressable>
                ) : null}
              </View>
              {overlay ? (
                <View className="gap-2">
                  <Text style={{ color: theme.colors.textSecondary, fontSize: typography.fontSize.caption }}>Move overlay within the preview</Text>
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row gap-3">
                      <Pressable accessibilityRole="button" accessibilityLabel="Move overlay left" onPress={() => moveOverlay('left')}><ArrowLeft color={theme.colors.textPrimary} size={18} /></Pressable>
                      <Pressable accessibilityRole="button" accessibilityLabel="Move overlay up" onPress={() => moveOverlay('up')}><ArrowUp color={theme.colors.textPrimary} size={18} /></Pressable>
                      <Pressable accessibilityRole="button" accessibilityLabel="Move overlay down" onPress={() => moveOverlay('down')}><ArrowDown color={theme.colors.textPrimary} size={18} /></Pressable>
                      <Pressable accessibilityRole="button" accessibilityLabel="Move overlay right" onPress={() => moveOverlay('right')}><ArrowRight color={theme.colors.textPrimary} size={18} /></Pressable>
                    </View>
                    <View className="flex-row gap-3">
                      {([{ value: 'left', Icon: AlignLeft }, { value: 'center', Icon: AlignCenter }, { value: 'right', Icon: AlignRight }] as const).map(({ value, Icon }) => (
                        <Pressable key={value} accessibilityRole="button" accessibilityLabel={`${value} overlay alignment`} onPress={() => updateOverlay(overlay.id, { alignment: value })}>
                          <Icon color={overlay.alignment === value ? theme.colors.textPrimary : theme.colors.textMuted} size={18} />
                        </Pressable>
                      ))}
                    </View>
                  </View>
                  <View className="flex-row gap-2">
                    {(['regular', 'medium', 'bold'] as const).map((style) => (
                      <Pressable key={style} accessibilityRole="button" accessibilityState={{ selected: overlay.style === style }} onPress={() => updateOverlay(overlay.id, { style })}
                        className="flex-1 items-center rounded-lg py-2" style={{ backgroundColor: overlay.style === style ? theme.colors.textPrimary : theme.colors.surface }}>
                        <Text style={{ color: overlay.style === style ? theme.colors.surface : theme.colors.textPrimary, fontFamily: typography.fontFamily[style] }}>{style}</Text>
                      </Pressable>
                    ))}
                    {(['light', 'dark'] as const).map((color) => (
                      <Pressable key={color} accessibilityRole="button" accessibilityState={{ selected: overlay.color === color }} onPress={() => updateOverlay(overlay.id, { color: color as StoryTextColor })}
                        className="flex-1 items-center rounded-lg py-2" style={{ backgroundColor: overlay.color === color ? theme.colors.textPrimary : theme.colors.surface }}>
                        <Text style={{ color: overlay.color === color ? theme.colors.surface : theme.colors.textPrimary }}>{color === 'light' ? 'Light' : 'Dark'}</Text>
                      </Pressable>
                    ))}
                    <Pressable accessibilityRole="button" accessibilityLabel="Remove text overlay" onPress={() => updateItem(selected.id, (item) => ({ ...item, textOverlays: item.textOverlays.filter((entry) => entry.id !== overlay.id) }))}>
                      <Trash2 color={theme.colors.textPrimary} size={18} />
                    </Pressable>
                  </View>
                </View>
              ) : null}
            </>
          )}
          <TextInput accessibilityLabel="Story caption" value={selected.caption}
            onChangeText={(caption) => updateItem(selected.id, (item) => ({ ...item, caption }))}
            placeholder="Add a caption (optional)" placeholderTextColor={theme.colors.textMuted}
            className="min-h-11 rounded-xl px-3" style={{ backgroundColor: theme.colors.surface, color: theme.colors.textPrimary }} />
        </View>
      ) : null}
    </View>
  );
}

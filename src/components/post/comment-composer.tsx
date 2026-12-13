import { useState, type ComponentRef, type RefObject } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { Send, Smile } from 'lucide-react-native';

import { dimensions, typography, useTheme } from '@/theme';

import { PostAvatar } from './post-avatar';

const EMOJI_OPTIONS = ['😊', '😍', '❤️', '😂', '🔥', '👏'];

type CommentComposerProps = {
  currentUserAvatar?: string | null;
  currentUsername: string;
  inputRef?: RefObject<ComponentRef<typeof TextInput> | null>;
  onSubmit: (text: string) => Promise<void>;
};

export function CommentComposer({
  currentUserAvatar,
  currentUsername,
  inputRef,
  onSubmit,
}: CommentComposerProps) {
  const { theme } = useTheme();
  const [value, setValue] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const trimmed = value.trim();
    if (!trimmed || isSubmitting) return;
    if (trimmed.length > 500) {
      setError('Comments must be 500 characters or fewer.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit(trimmed);
      setValue('');
      setShowEmojiPicker(false);
    } catch {
      setError('Your comment could not be sent. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View className="px-4 pb-4">
      <View className="flex-row items-end" style={{ gap: theme.spacing.two }}>
        <PostAvatar uri={currentUserAvatar} name={currentUsername} size={dimensions.avatarLg} />
        <View
          className="min-h-14 flex-1 flex-row items-center rounded-full px-3"
          style={{ backgroundColor: theme.colors.input, borderRadius: theme.radius.full, gap: theme.spacing.two }}>
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={(next) => {
              setValue(next);
              if (error) setError(null);
            }}
            placeholder="Add a comment…"
            placeholderTextColor={theme.colors.textMuted}
            multiline
            maxLength={500}
            editable={!isSubmitting}
            accessibilityLabel="Add a comment"
            textAlignVertical="center"
            className="max-h-28 min-h-11 flex-1 py-3"
            style={{
              color: theme.colors.textPrimary,
              fontFamily: typography.fontFamily.regular,
              fontSize: typography.fontSize.body,
              lineHeight: typography.lineHeight.body,
            }}
            onFocus={() => setShowEmojiPicker(false)}
          />
          <Pressable
            className="h-11 w-11 items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel="Choose emoji"
            accessibilityState={{ expanded: showEmojiPicker }}
            onPress={() => setShowEmojiPicker((visible) => !visible)}>
            <Smile size={dimensions.iconXl} color={theme.colors.icon} />
          </Pressable>
          <Pressable
            className="h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: theme.colors.surfaceElevated, opacity: value.trim() && !isSubmitting ? 1 : 0.5 }}
            accessibilityRole="button"
            accessibilityLabel="Send comment"
            accessibilityState={{ disabled: !value.trim() || isSubmitting, busy: isSubmitting }}
            disabled={!value.trim() || isSubmitting}
            onPress={submit}>
            {isSubmitting ? (
              <ActivityIndicator size="small" color={theme.colors.textPrimary} />
            ) : (
              <Send size={dimensions.iconLg} color={theme.colors.textPrimary} />
            )}
          </Pressable>
        </View>
      </View>
      {showEmojiPicker && (
        <View className="mt-3 flex-row justify-end rounded-2xl p-2" style={{ backgroundColor: theme.colors.surfaceElevated, gap: theme.spacing.two }}>
          {EMOJI_OPTIONS.map((emoji) => (
            <Pressable
              key={emoji}
              className="h-11 w-11 items-center justify-center"
              accessibilityRole="button"
              accessibilityLabel={`Insert ${emoji} emoji`}
              onPress={() => setValue((current) => `${current}${emoji}`)}>
              <Text style={{ fontSize: typography.fontSize.title }}>{emoji}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {error && (
        <Text accessibilityRole="alert" className="mt-2" style={{ color: theme.colors.textSecondary, fontSize: typography.fontSize.caption }}>
          {error}
        </Text>
      )}
    </View>
  );
}

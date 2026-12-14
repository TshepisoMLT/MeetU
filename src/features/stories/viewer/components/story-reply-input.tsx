import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { Send } from 'lucide-react-native';

import { dimensions, typography, useTheme } from '@/theme';

type StoryReplyInputProps = {
  disabled?: boolean;
  onSubmit: (text: string) => Promise<void>;
};

export function StoryReplyInput({ disabled = false, onSubmit }: StoryReplyInputProps) {
  const { theme } = useTheme();
  const [value, setValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const text = value.trim();
    if (!text || disabled || isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit(text);
      setValue('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Your reply could not be sent.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View className="flex-1">
      <View className="min-h-12 flex-row items-center rounded-full px-4" style={{ backgroundColor: theme.colors.overlaySurface, borderWidth: 1, borderColor: theme.colors.overlayBorder }}>
        <TextInput
          value={value}
          onChangeText={(next) => {
            setValue(next);
            if (error) setError(null);
          }}
          placeholder="Reply to story…"
          placeholderTextColor={theme.colors.overlayTextMuted}
          editable={!disabled && !isSubmitting}
          maxLength={1000}
          returnKeyType="send"
          onSubmitEditing={submit}
          accessibilityLabel="Reply to this story"
          className="min-h-11 flex-1 py-2"
          style={{ color: theme.colors.overlayText, fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.body }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send story reply"
          accessibilityState={{ disabled: !value.trim() || disabled || isSubmitting, busy: isSubmitting }}
          disabled={!value.trim() || disabled || isSubmitting}
          onPress={submit}
          className="h-11 w-11 items-center justify-center">
          {isSubmitting ? <ActivityIndicator color={theme.colors.overlayText} /> : <Send size={dimensions.iconLg} color={theme.colors.overlayText} />}
        </Pressable>
      </View>
      {error ? <Text accessibilityRole="alert" className="mt-1 px-3" style={{ color: theme.colors.overlayText, fontSize: typography.fontSize.caption }}>{error}</Text> : null}
    </View>
  );
}

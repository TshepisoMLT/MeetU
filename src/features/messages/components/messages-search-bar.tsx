import { Search, X } from 'lucide-react-native';
import { Pressable, TextInput, View } from 'react-native';

import { typography, useTheme } from '@/theme';

type MessagesSearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
  onClear: () => void;
};

export function MessagesSearchBar({ value, onChangeText, onClear }: MessagesSearchBarProps) {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <View
      className="h-12 flex-row items-center gap-3 rounded-full px-4"
      style={{ backgroundColor: colors.input }}>
      <Search size={21} color={colors.textSecondary} />
      <TextInput
        accessibilityLabel="Search messages, people and groups"
        className="min-w-0 flex-1 py-0 text-[15px]"
        placeholder="Search messages"
        placeholderTextColor={colors.textSecondary}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
        autoCorrect={false}
        style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.regular }}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear message search"
          hitSlop={8}
          onPress={onClear}
          className="h-9 w-9 items-center justify-center">
          <X size={19} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

import type { LucideIcon } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

import { dimensions, typography, useTheme } from '@/theme';

export type SettingsRowProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  value?: string;
  isLast?: boolean;
  onPress: () => void;
};

export function SettingsRow({
  title,
  description,
  icon: Icon,
  value,
  isLast = false,
  onPress,
}: SettingsRowProps) {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, description, value].filter(Boolean).join('. ')}
      accessibilityHint={`Opens ${title}`}
      onPress={onPress}
      className={`min-h-[76px] flex-row items-center gap-3 px-4 py-3 active:opacity-70 ${isLast ? '' : 'border-b'}`}
      style={!isLast ? { borderBottomColor: colors.divider } : undefined}>
      <View
        className="h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: colors.surfaceElevated }}>
        <Icon size={dimensions.iconMd} color={colors.icon} strokeWidth={1.8} />
      </View>
      <View className="min-w-0 flex-1">
        <Text
          className="text-[15px]"
          numberOfLines={1}
          style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>
          {title}
        </Text>
        <Text
          className="mt-0.5 text-[13px]"
          numberOfLines={2}
          style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular, lineHeight: 18 }}>
          {description}
        </Text>
      </View>
      {value ? (
        <Text
          className="max-w-[84px] text-right text-[13px]"
          numberOfLines={1}
          style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.medium }}>
          {value}
        </Text>
      ) : null}
      <ChevronRight size={18} color={colors.textMuted} />
    </Pressable>
  );
}

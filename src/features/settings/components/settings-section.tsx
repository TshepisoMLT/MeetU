import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { typography, useTheme } from '@/theme';

type SettingsSectionProps = {
  title: string;
  children: ReactNode;
};

export function SettingsSection({ title, children }: SettingsSectionProps) {
  const { theme } = useTheme();

  return (
    <View className="gap-3">
      <Text
        accessibilityRole="header"
        className="text-[18px]"
        style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>
        {title}
      </Text>
      <View
        className="overflow-hidden rounded-2xl border"
        style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}>
        {children}
      </View>
    </View>
  );
}

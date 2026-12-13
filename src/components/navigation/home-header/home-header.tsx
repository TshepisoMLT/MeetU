import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CreateButton } from './create-button';
import { ProfileAvatar } from './profile-avatar';

import { radius, spacing, typography, useTheme } from '@/theme';

type HomeHeaderProps = {
  profileImageUri?: string | null;
};

export function HomeHeader({ profileImageUri = null }: HomeHeaderProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="header"
      className="w-full flex-row items-center justify-between pb-2"
      style={{
        backgroundColor: theme.colors.background,
        paddingHorizontal: spacing.three,
        paddingTop: insets.top + spacing.two,
        borderRadius: radius.full,
      }}>
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        style={{
          color: theme.colors.textPrimary,
          fontFamily: typography.fontFamily.bold,
          fontSize: typography.fontSize.display,
          lineHeight: typography.lineHeight.display,
        }}>
        MeetU
      </Text>

      <View className="flex-row items-center" style={{ gap: spacing.three }}>
        <CreateButton />
        <ProfileAvatar imageUri={profileImageUri} />
      </View>
    </View>
  );
}

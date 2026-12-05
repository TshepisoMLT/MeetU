import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CreateButton } from './create-button';
import { ProfileAvatar } from './profile-avatar';

import { spacing, typography, useTheme } from '@/theme';

export function HomeHeader() {
  const { theme } = useTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.header,
        { backgroundColor: colors.background, paddingTop: insets.top + spacing.two },
      ]}>
      <Text accessibilityRole="header" style={[styles.logo, { color: colors.textPrimary }]}>
        MeetU
      </Text>
      <View style={styles.actions}>
        <CreateButton />
        <ProfileAvatar />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.three,
    paddingBottom: spacing.two,
  },
  logo: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.display,
    lineHeight: typography.lineHeight.display,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.three,
  },
});

import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppearanceSetting } from '@/features/settings/components/appearance-setting';
import { spacing, typography, useTheme } from '@/theme';

export default function SettingsScreen() {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <SafeAreaView edges={['top']} style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>
          Settings
        </Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          Account, privacy, and notification preferences will live here.
        </Text>
        <AppearanceSetting />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
    gap: spacing.three,
    paddingTop: spacing.three,
    paddingHorizontal: spacing.four,
  },
  title: {
    fontSize: typography.fontSize.display,
    lineHeight: typography.lineHeight.display,
    fontFamily: typography.fontFamily.bold,
  },
  description: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
  },
});

import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';

import { dimensions, radius, spacing, typography, useTheme } from '@/theme';

type PlaceholderScreenProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  edges?: Edge[];
};

export function PlaceholderScreen({
  title,
  description,
  icon: Icon,
  edges = ['top'],
}: PlaceholderScreenProps) {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <SafeAreaView edges={edges} style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={[styles.iconWrap, { backgroundColor: colors.surfaceElevated }]}>
          <Icon size={dimensions.iconXl} color={colors.icon} />
        </View>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>
          {title}
        </Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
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
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.three,
    paddingHorizontal: spacing.four,
  },
  iconWrap: {
    width: dimensions.iconContainerLg,
    height: dimensions.iconContainerLg,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: typography.fontSize.display,
    lineHeight: typography.lineHeight.display,
    fontFamily: typography.fontFamily.bold,
    textAlign: 'center',
  },
  description: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    textAlign: 'center',
    maxWidth: dimensions.contentMaxWidth,
  },
});

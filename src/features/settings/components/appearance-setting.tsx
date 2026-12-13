import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  dimensions,
  radius,
  spacing,
  typography,
  useTheme,
  type ThemePreference,
} from '@/theme';

const appearanceOptions: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function AppearanceSetting() {
  const { preference, setPreference, theme } = useTheme();
  const { colors } = theme;

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.heading, { color: colors.textPrimary }]}>
        Appearance
      </Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Appearance"
        style={[styles.group, { backgroundColor: colors.input, borderColor: colors.border }]}>
        {appearanceOptions.map((option) => {
          const isSelected = option.value === preference;

          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ checked: isSelected }}
              onPress={() => setPreference(option.value)}
              style={({ pressed }) => [
                styles.option,
                { backgroundColor: isSelected ? colors.textPrimary : 'transparent' },
                pressed && styles.pressed,
              ]}>
              <Text
                style={[
                  styles.optionLabel,
                  { color: isSelected ? colors.background : colors.textSecondary },
                ]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[styles.hint, { color: colors.textSecondary }]}>
        System follows your device appearance setting.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.two,
  },
  heading: {
    fontSize: typography.fontSize.title,
    lineHeight: typography.lineHeight.title,
    fontFamily: typography.fontFamily.semibold,
  },
  group: {
    flexDirection: 'row',
    gap: spacing.one,
    padding: spacing.one,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  option: {
    flex: 1,
    minHeight: dimensions.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  optionLabel: {
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    fontFamily: typography.fontFamily.semibold,
  },
  pressed: {
    opacity: 0.7,
  },
  hint: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.caption,
    lineHeight: typography.lineHeight.caption,
  },
});

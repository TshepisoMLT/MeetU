import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Eye, EyeOff } from 'lucide-react-native';

import { useTheme } from '@/theme';

type AuthShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.brand}>MeetU</Text>
          <View style={styles.heading}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
          </View>
          <View style={styles.form}>{children}</View>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type AuthFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoComplete?: TextInputProps['autoComplete'];
  textContentType?: TextInputProps['textContentType'];
  secureTextEntry?: boolean;
};

export function AuthField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoComplete,
  textContentType,
  secureTextEntry = false,
}: AuthFieldProps) {
  const { theme } = useTheme();
  const styles = makeStyles(theme);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isSecure = secureTextEntry && !isPasswordVisible;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          accessibilityLabel={label}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textMuted}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          textContentType={textContentType}
          secureTextEntry={isSecure}
          autoCorrect={false}
          selectionColor={theme.colors.textPrimary}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            hitSlop={10}
            onPress={() => setIsPasswordVisible((visible) => !visible)}
            style={styles.visibilityButton}
          >
            {isPasswordVisible
              ? <EyeOff size={20} color={theme.colors.icon} />
              : <Eye size={20} color={theme.colors.icon} />}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

type AuthButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
};

export function AuthButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
}: AuthButtonProps) {
  const { theme } = useTheme();
  const styles = makeStyles(theme);
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isPrimary ? styles.primaryButton : styles.secondaryButton,
        (disabled || loading) && styles.disabledButton,
        pressed && !disabled && !loading && styles.pressedButton,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? theme.colors.surface : theme.colors.textPrimary} />
      ) : (
        <Text style={[styles.buttonText, !isPrimary && styles.secondaryButtonText]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function AuthLink({
  label,
  onPress,
  align = 'center',
}: {
  label: string;
  onPress: () => void;
  align?: 'left' | 'center' | 'right';
}) {
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  return (
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={8}>
      <Text style={[styles.link, { textAlign: align }]}>{label}</Text>
    </Pressable>
  );
}

export function AuthNotice({
  message,
  variant = 'error',
}: {
  message: string;
  variant?: 'error' | 'success';
}) {
  const { theme } = useTheme();
  const styles = makeStyles(theme);
  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.notice,
        {
          backgroundColor: variant === 'success' ? theme.colors.surfaceElevated : theme.colors.input,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <Text style={styles.noticeText}>{message}</Text>
    </View>
  );
}

export function AuthLoadingView() {
  const { theme } = useTheme();
  const styles = makeStyles(theme);
  return (
    <SafeAreaView style={[styles.loadingScreen, { backgroundColor: theme.colors.background }]}>
      <Text style={styles.brand}>MeetU</Text>
      <ActivityIndicator color={theme.colors.textPrimary} />
    </SafeAreaView>
  );
}

const makeStyles = (theme: ReturnType<typeof useTheme>['theme']) => StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.four,
    paddingVertical: theme.spacing.five,
  },
  brand: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily.bold,
    fontSize: 28,
    lineHeight: 36,
    marginBottom: theme.spacing.six,
  },
  heading: { gap: theme.spacing.two, marginBottom: theme.spacing.five },
  title: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily.bold,
    fontSize: theme.typography.fontSize.heading,
    lineHeight: theme.typography.lineHeight.heading,
  },
  description: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.fontFamily.regular,
    fontSize: theme.typography.fontSize.body,
    lineHeight: theme.typography.lineHeight.body,
  },
  form: { gap: theme.spacing.three },
  footer: { marginTop: theme.spacing.four, gap: theme.spacing.three },
  field: { gap: theme.spacing.two },
  label: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily.medium,
    fontSize: theme.typography.fontSize.caption,
  },
  inputRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.input,
    paddingHorizontal: theme.spacing.three,
  },
  input: {
    flex: 1,
    minHeight: 52,
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily.regular,
    fontSize: theme.typography.fontSize.body,
    paddingVertical: theme.spacing.two,
  },
  visibilityButton: { padding: theme.spacing.one, marginLeft: theme.spacing.two },
  button: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.four,
  },
  primaryButton: { backgroundColor: theme.colors.textPrimary },
  secondaryButton: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  buttonText: {
    color: theme.colors.background,
    fontFamily: theme.typography.fontFamily.semibold,
    fontSize: theme.typography.fontSize.body,
  },
  secondaryButtonText: { color: theme.colors.textPrimary },
  disabledButton: { opacity: 0.55 },
  pressedButton: { opacity: 0.78 },
  link: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily.medium,
    fontSize: theme.typography.fontSize.caption,
    textDecorationLine: 'underline',
  },
  notice: {
    borderWidth: 1,
    borderRadius: theme.radius.md,
    padding: theme.spacing.three,
  },
  noticeText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.typography.fontFamily.regular,
    fontSize: theme.typography.fontSize.caption,
    lineHeight: theme.typography.lineHeight.caption,
  },
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.four,
  },
});

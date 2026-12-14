import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  PanResponder,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Camera, Images, Type, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions, radius, spacing, typography, useTheme } from '@/theme';
import type { StoryCreationAction } from '../types';

type StoryCreationSheetProps = {
  visible: boolean;
  onDismiss: () => void;
  onSelect: (action: StoryCreationAction) => void;
};

const ACTIONS = [
  { id: 'camera', title: 'Camera', description: 'Capture a photo or video', Icon: Camera },
  { id: 'gallery', title: 'Gallery', description: 'Choose photos or videos from your device', Icon: Images },
  { id: 'text', title: 'Text Story', description: 'Create a story using text', Icon: Type },
] as const satisfies ReadonlyArray<{
  id: StoryCreationAction;
  title: string;
  description: string;
  Icon: typeof Camera;
}>;

export function StoryCreationSheet({ visible, onDismiss, onSelect }: StoryCreationSheetProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const sheetHeight = Math.min(height * 0.54, 420);
  const [translateY] = useState(() => new Animated.Value(sheetHeight));
  const isClosing = useRef(false);

  const animateClose = useCallback((afterClose?: () => void) => {
    if (isClosing.current) return;
    isClosing.current = true;
    Animated.timing(translateY, {
      toValue: sheetHeight,
      duration: 180,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        onDismiss();
        afterClose?.();
      }
      isClosing.current = false;
    });
  }, [onDismiss, sheetHeight, translateY]);

  useEffect(() => {
    if (!visible) return;
    isClosing.current = false;
    translateY.setValue(sheetHeight);
    Animated.spring(translateY, {
      toValue: 0,
      damping: 24,
      stiffness: 220,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  }, [sheetHeight, translateY, visible]);

  useEffect(() => {
    if (!visible) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      animateClose();
      return true;
    });
    return () => subscription.remove();
  }, [animateClose, visible]);

  const panResponder = useMemo(
    () => PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, gesture) =>
        gesture.dy > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy > 0) translateY.setValue(gesture.dy);
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy > 90 || gesture.vy > 0.65) {
          animateClose();
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            damping: 24,
            stiffness: 220,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true }).start();
      },
    }),
    [animateClose, translateY],
  );

  if (!visible) return null;

  return (
    <View className="absolute inset-0 justify-end" style={{ zIndex: 50 }} accessibilityViewIsModal>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss story creation"
        onPress={() => animateClose()}
        className="absolute inset-0"
        style={{ backgroundColor: theme.colors.scrim }}
      />
      <Animated.View
        {...panResponder.panHandlers}
        accessibilityViewIsModal
        className="overflow-hidden px-5 pt-3"
        style={{
          height: sheetHeight,
          borderTopLeftRadius: radius.xl,
          borderTopRightRadius: radius.xl,
          paddingBottom: Math.max(insets.bottom, spacing.three),
          backgroundColor: theme.colors.surface,
          transform: [{ translateY }],
        }}>
        <View className="mb-3 flex-row items-center justify-between">
          <View className="h-1 w-10 rounded-full" style={{ backgroundColor: theme.colors.border }} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close story creation"
            onPress={() => animateClose()}
            className="h-11 w-11 items-center justify-center rounded-full active:opacity-60"
            style={{ backgroundColor: theme.colors.surfaceElevated }}>
            <X size={dimensions.iconMd} color={theme.colors.icon} />
          </Pressable>
        </View>
        <Text
          className="mb-1"
          style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.semibold, fontSize: typography.fontSize.title }}>
          Create a story
        </Text>
        <Text
          className="mb-4"
          style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.caption }}>
          Choose how you want to share.
        </Text>
        <View className="gap-2">
          {ACTIONS.map(({ id, title, description, Icon }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`${title}. ${description}`}
              onPress={() => animateClose(() => onSelect(id))}
              className="min-h-[64px] flex-row items-center rounded-xl px-3 active:opacity-70"
              style={{ backgroundColor: theme.colors.surfaceElevated }}>
              <View className="mr-3 h-11 w-11 items-center justify-center rounded-full" style={{ backgroundColor: theme.colors.surface }}>
                <Icon size={dimensions.iconLg} color={theme.colors.icon} />
              </View>
              <View className="flex-1">
                <Text style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.body }}>
                  {title}
                </Text>
                <Text style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.caption }}>
                  {description}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

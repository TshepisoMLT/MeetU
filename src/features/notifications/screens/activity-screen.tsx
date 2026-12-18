import { ArrowLeft, Bell } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { typography, useTheme } from '@/theme';

export default function ActivityScreen() {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: colors.background }}>
      <View className="flex-row items-center gap-3 px-4 pb-4 pt-3">
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()} className="h-11 w-11 items-center justify-center">
          <ArrowLeft size={23} color={colors.icon} />
        </Pressable>
        <Text accessibilityRole="header" className="text-[24px]" style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.bold }}>
          Activity
        </Text>
      </View>
      <View className="flex-1 items-center justify-center px-8">
        <View className="h-16 w-16 items-center justify-center rounded-full" style={{ backgroundColor: colors.surfaceElevated }}>
          <Bell size={28} color={colors.icon} />
        </View>
        <Text className="mt-4 text-[17px]" style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>
          You’re all caught up
        </Text>
        <Text className="mt-1 text-center text-[14px]" style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
          Your MeetU activity and notifications will appear here.
        </Text>
      </View>
    </SafeAreaView>
  );
}

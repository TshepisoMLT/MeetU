import { Redirect, Tabs } from 'expo-router';
import { Compass, House, MessageCircle, Settings } from 'lucide-react-native';

import { AuthLoadingView } from '@/components/auth/auth-ui';
import { useAuth } from '@/lib/backend/auth-provider';
import { dimensions, typography, useTheme } from '@/theme';

export default function TabLayout() {
  const { isLoading, session } = useAuth();
  const { theme } = useTheme();
  const { colors } = theme;

  if (isLoading) return <AuthLoadingView />;
  if (!session) return <Redirect href="/(auth)" />;

  const tabIconColor = (focused: boolean) => (focused ? colors.textPrimary : colors.textSecondary);
  const tabIconFill = (focused: boolean) => (focused ? colors.textPrimary : 'none');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.textPrimary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: { fontFamily: typography.fontFamily.medium },
        tabBarStyle: {
          backgroundColor: colors.navigation,
          borderTopColor: colors.divider,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <House size={dimensions.iconLg} color={tabIconColor(focused)} fill={tabIconFill(focused)} />
          ),
          headerShown: true,
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ focused }) => (
            <Compass size={dimensions.iconLg} color={tabIconColor(focused)} fill={tabIconFill(focused)} />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Messages',
          tabBarIcon: ({ focused }) => (
            <MessageCircle size={dimensions.iconLg} color={tabIconColor(focused)} fill={tabIconFill(focused)} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused }) => (
            <Settings size={dimensions.iconLg} color={tabIconColor(focused)} />
          ),
        }}
      />
    </Tabs>
  );
}

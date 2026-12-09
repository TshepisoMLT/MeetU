import { Tabs } from 'expo-router';
import { Compass, House, MessageCircle, Settings } from 'lucide-react-native';

import { dimensions, typography, useTheme } from '@/theme';

export default function TabLayout() {
  const { theme } = useTheme();
  const { colors } = theme;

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
            <House
              size={dimensions.iconLg}
              color={tabIconColor(focused)}
              fill={tabIconFill(focused)}
            />
          ),
          headerShown:true
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ focused }) => (
            <Compass
              size={dimensions.iconLg}
              color={tabIconColor(focused)}
              fill={tabIconFill(focused)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Messages',
          tabBarIcon: ({ focused }) => (
            <MessageCircle
              size={dimensions.iconLg}
              color={tabIconColor(focused)}
              fill={tabIconFill(focused)}
            />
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

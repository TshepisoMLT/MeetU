import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { dimensions, useTheme } from '@/theme';

export default function TabLayout() {
  const { theme } = useTheme();
  const { colors } = theme;

  const tabIconColor = (focused: boolean) => (focused ? colors.textPrimary : colors.textSecondary);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.textPrimary,
        tabBarInactiveTintColor: colors.textSecondary,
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
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={dimensions.iconLg}
              color={tabIconColor(focused)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'compass' : 'compass-outline'}
              size={dimensions.iconLg}
              color={tabIconColor(focused)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Messages',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'chatbubbles' : 'chatbubbles-outline'}
              size={dimensions.iconLg}
              color={tabIconColor(focused)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'settings' : 'settings-outline'}
              size={dimensions.iconLg}
              color={tabIconColor(focused)}
            />
          ),
        }}
      />
    </Tabs>
  );
}

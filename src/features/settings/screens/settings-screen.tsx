import {
  BarChart3,
  Bell,
  ChevronRight,
  CircleHelp,
  Crown,
  Globe,
  Info,
  Link as LinkIcon,
  LogOut,
  Palette,
  Search,
  Shield,
  User,
  X,
  type LucideIcon,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { currentUser } from '@/data/demo-users';
import {
  typography,
  useTheme,
  type ThemePreference,
} from '@/theme';
import type { User as MeetUUser } from '@/types/models';
import { signOut } from '@/lib/backend/auth';

import { SettingsRow } from '../components/settings-row';
import { SettingsSection } from '../components/settings-section';

type SettingItem = {
  title: string;
  description: string;
  icon: LucideIcon;
  value?: string;
};

type SettingsGroup = {
  title: string;
  items: SettingItem[];
};

const appearanceLabels: Record<ThemePreference, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

function formatJoinDate(joinedAt?: string): string {
  if (!joinedAt) return 'Join date unavailable';

  const date = new Date(joinedAt);
  if (Number.isNaN(date.getTime())) return 'Join date unavailable';

  return `Joined ${new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(date)}`;
}

function ProfileSummaryCard({ user }: { user: MeetUUser }) {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Account settings for ${user.displayName}, @${user.username}`}
      accessibilityHint="Opens Account Settings"
      onPress={() => Alert.alert('Account Settings', 'Account settings are not available yet.')}
      className="min-h-[100px] flex-row items-center gap-4 rounded-2xl border px-4 py-4 active:opacity-70"
      style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
      <View
        className="h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full"
        style={{ backgroundColor: colors.surfaceElevated }}>
        {user.avatarUrl ? (
          <Image
            source={{ uri: user.avatarUrl }}
            accessibilityLabel={`${user.displayName}'s profile picture`}
            className="h-full w-full"
            resizeMode="cover"
          />
        ) : (
          <User size={28} color={colors.icon} strokeWidth={1.7} />
        )}
      </View>
      <View className="min-w-0 flex-1">
        <Text
          className="text-[17px]"
          numberOfLines={1}
          style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>
          {user.displayName}
        </Text>
        <Text
          className="mt-0.5 text-[14px]"
          numberOfLines={1}
          style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
          @{user.username}
        </Text>
        <Text
          className="mt-1 text-[12px]"
          numberOfLines={1}
          style={{ color: colors.textMuted, fontFamily: typography.fontFamily.regular }}>
          {formatJoinDate(user.joinedAt)}
        </Text>
      </View>
      <ChevronRight size={20} color={colors.textMuted} />
    </Pressable>
  );
}

function PremiumCard() {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <View
      className="flex-row items-center gap-3 rounded-2xl border px-4 py-4"
      style={{ backgroundColor: colors.surfaceElevated, borderColor: colors.border }}>
      <View
        className="h-11 w-11 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: colors.surface }}>
        <Crown size={23} color={colors.icon} strokeWidth={1.8} />
      </View>
      <View className="min-w-0 flex-1">
        <Text
          className="text-[16px]"
          style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>
          MeetU Premium
        </Text>
        <Text
          className="mt-0.5 text-[13px]"
          numberOfLines={2}
          style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular, lineHeight: 18 }}>
          Unlock exclusive features.
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Upgrade to MeetU Premium"
        accessibilityHint="Premium plans are not available yet"
        onPress={() => Alert.alert('MeetU Premium', 'Premium upgrades are not available yet.')}
        className="min-h-11 items-center justify-center rounded-full px-4 active:opacity-70"
        style={{ backgroundColor: colors.textPrimary }}>
        <Text
          className="text-[13px]"
          style={{ color: colors.background, fontFamily: typography.fontFamily.semibold }}>
          Upgrade
        </Text>
      </Pressable>
    </View>
  );
}

function SettingsSearch({
  value,
  onChangeText,
  onClose,
}: {
  value: string;
  onChangeText: (value: string) => void;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <View
      className="h-12 flex-row items-center gap-3 rounded-xl border px-3"
      style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
      <Search size={18} color={colors.textMuted} />
      <TextInput
        accessibilityLabel="Search settings"
        autoFocus
        className="min-w-0 flex-1 py-0 text-[15px]"
        placeholder="Search settings"
        placeholderTextColor={colors.textMuted}
        returnKeyType="search"
        value={value}
        onChangeText={onChangeText}
        style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.regular }}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close settings search"
        hitSlop={8}
        onPress={onClose}
        className="h-9 w-9 items-center justify-center">
        <X size={18} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
}

export default function SettingsOverview() {
  const { theme, preference } = useTheme();
  const { colors } = theme;
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const groups = useMemo<SettingsGroup[]>(() => [
    {
      title: 'Account',
      items: [
        { title: 'Account Settings', description: 'Manage your profile and account.', icon: User },
        { title: 'Privacy & Safety', description: 'Control who can see and interact with you.', icon: Shield },
        { title: 'Notifications', description: 'Manage alerts and preferences.', icon: Bell },
        { title: 'Connected Accounts', description: 'Link your other accounts.', icon: LinkIcon },
      ],
    },
    {
      title: 'App Preferences',
      items: [
        {
          title: 'Appearance',
          description: 'Light, Dark or System.',
          icon: Palette,
          value: appearanceLabels[preference],
        },
        { title: 'Language', description: 'Choose your language.', icon: Globe, value: 'English' },
        { title: 'Data Usage', description: 'Manage mobile data usage.', icon: BarChart3 },
      ],
    },
    {
      title: 'Support',
      items: [
        { title: 'Help & Support', description: 'Get help or contact us.', icon: CircleHelp },
        { title: 'About MeetU', description: 'Application version information.', icon: Info },
      ],
    },
  ], [preference]);

  const filteredGroups = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return groups;

    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) =>
          `${item.title} ${item.description}`.toLocaleLowerCase().includes(query),
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [groups, searchQuery]);

  const handleLogOut = () => {
    Alert.alert(
      'Log out?',
      'Are you sure you want to log out of MeetU?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
            } catch {
              Alert.alert('Unable to log out', 'Please try again.');
            }
          },
        },
      ],
    );
  };

  const handleSettingPress = (title: string) => {
    Alert.alert(title, `${title} is not available yet.`);
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: colors.background }}>
      <View className="gap-4 px-5 pb-4 pt-3">
        <View className="min-h-10 flex-row items-center justify-between">
          <Text
            accessibilityRole="header"
            className="text-[30px]"
            style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.bold, lineHeight: 38 }}>
            Settings
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isSearchOpen ? 'Close settings search' : 'Search settings'}
            accessibilityState={{ expanded: isSearchOpen }}
            onPress={() => {
              setIsSearchOpen((open) => !open);
              setSearchQuery('');
            }}
            className="h-11 w-11 items-center justify-center rounded-full active:opacity-70"
            style={{ backgroundColor: colors.surface }}>
            {isSearchOpen ? (
              <X size={21} color={colors.icon} />
            ) : (
              <Search size={21} color={colors.icon} />
            )}
          </Pressable>
        </View>
        {isSearchOpen ? (
          <SettingsSearch
            value={searchQuery}
            onChangeText={setSearchQuery}
            onClose={() => {
              setIsSearchOpen(false);
              setSearchQuery('');
            }}
          />
        ) : null}
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-6 px-5 pb-8 pt-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <ProfileSummaryCard user={currentUser} />
        <PremiumCard />

        {filteredGroups.length > 0 ? filteredGroups.map((group) => (
          <SettingsSection key={group.title} title={group.title}>
            {group.items.map((item, index) => (
              <SettingsRow
                key={item.title}
                title={item.title}
                description={item.description}
                icon={item.icon}
                value={item.value}
                isLast={index === group.items.length - 1}
                onPress={() => handleSettingPress(item.title)}
              />
            ))}
          </SettingsSection>
        )) : (
          <View className="items-center rounded-2xl px-5 py-10" style={{ backgroundColor: colors.surface }}>
            <Search size={24} color={colors.textMuted} />
            <Text
              className="mt-3 text-[15px]"
              style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>
              No settings found
            </Text>
            <Text
              className="mt-1 text-center text-[13px]"
              style={{ color: colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
              Try another search term.
            </Text>
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log out"
          accessibilityHint="Asks for confirmation before logging out"
          onPress={handleLogOut}
          className="min-h-12 flex-row items-center justify-center gap-2 rounded-2xl border active:opacity-70"
          style={{ backgroundColor: colors.surface, borderColor: colors.border }}>
          <LogOut size={19} color={colors.textPrimary} />
          <Text
            className="text-[15px]"
            style={{ color: colors.textPrimary, fontFamily: typography.fontFamily.semibold }}>
            Log Out
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

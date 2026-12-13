import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { radius, useTheme } from '@/theme';

type PostCardProps = PropsWithChildren;

export function PostCard({ children }: PostCardProps) {
  const { theme } = useTheme();

  return (
    <View
      className="w-full overflow-hidden"
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: theme.radius.xl,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.elevation.sm,
      }}>
      {children}
    </View>
  );
}

import type { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { useTheme } from '@/theme';

type PostCardProps = PropsWithChildren;

export function PostCard({ children }: PostCardProps) {
  const { theme } = useTheme();

  return (
    <View
      className="w-full overflow-hidden"
      style={{
        backgroundColor: theme.colors.surface,
      }}>
      {children}
    </View>
  );
}

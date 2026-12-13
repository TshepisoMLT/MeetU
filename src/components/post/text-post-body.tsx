import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { typography, useTheme } from '@/theme';

const COLLAPSED_CHARACTER_LIMIT = 280;

type TextPostBodyProps = {
  text: string;
};

function getCollapsedText(value: string) {
  const candidate = value.slice(0, COLLAPSED_CHARACTER_LIMIT);
  const boundary = candidate.lastIndexOf(' ');
  return `${candidate.slice(0, boundary > 180 ? boundary : COLLAPSED_CHARACTER_LIMIT).trimEnd()}…`;
}

export function TextPostBody({ text }: TextPostBodyProps) {
  const { theme } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const canCollapse = text.length > COLLAPSED_CHARACTER_LIMIT;
  const visibleText = canCollapse && !expanded ? getCollapsedText(text) : text;

  return (
    <View className="px-4 pb-4 pt-5">
      <Text
        selectable
        style={{
          color: theme.colors.textPrimary,
          fontFamily: typography.fontFamily.regular,
          fontSize: typography.fontSize.bodyLarge,
          lineHeight: typography.lineHeight.bodyLarge + 6,
        }}>
        {visibleText}
      </Text>
      {canCollapse && (
        <Pressable
          className="mt-2 min-h-11 self-start justify-center"
          accessibilityRole="button"
          accessibilityLabel={expanded ? 'See less post text' : 'Read more post text'}
          onPress={() => setExpanded((value) => !value)}>
          <Text style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.semibold, fontSize: typography.fontSize.body }}>
            {expanded ? 'See less' : 'More'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

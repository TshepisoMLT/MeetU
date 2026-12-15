import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Circle, Svg } from 'react-native-svg';

import { dimensions, spacing, useTheme } from '@/theme';

type StoryRingProps = {
  unseen: boolean;
  children: ReactNode;
};

const RING_SIZE = dimensions.avatarLg + spacing.three - spacing.one;
const RING_STROKE = 2.5;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const SEGMENT_COUNT = 6;
const GAP_SIZE = spacing.one;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const SEGMENT_LENGTH = (CIRCUMFERENCE - GAP_SIZE * SEGMENT_COUNT) / SEGMENT_COUNT;

export function StoryRing({ unseen, children }: StoryRingProps) {
  const { theme } = useTheme();

  return (
    <View
      className="items-center justify-center rounded-full"
      style={{
        width: RING_SIZE,
        height: RING_SIZE,
        ...(!unseen ? { borderWidth: 1.5, borderColor: theme.colors.border } : {}),
      }}>
      {unseen ? (
        <Svg
          width={RING_SIZE}
          height={RING_SIZE}
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          pointerEvents="none"
          style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
          <Circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RING_RADIUS}
            fill="none"
            stroke={theme.colors.storyUnseenRing}
            strokeWidth={RING_STROKE}
            strokeDasharray={`${SEGMENT_LENGTH} ${GAP_SIZE}`}
            strokeLinecap="round"
          />
        </Svg>
      ) : null}
      {children}
    </View>
  );
}

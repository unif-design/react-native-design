import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { GlassLayer } from '../GlassLayer';
import {
  motion,
  useColors,
  usePrefersReducedMotion,
  useThemedStyles,
} from '../../../theme';
import {
  nativeFallbackStyles,
  useNativeFallbackLight,
} from '../../../theme/nativeFallbackStyles';
import { childTestID } from '../../../utils/testID';
import { dotColorFor, makeStyles } from './styles';
import type { ToastItem } from './store';

export function ToastRow({
  item,
  testID,
}: {
  item: ToastItem;
  testID?: string;
}): React.JSX.Element {
  const { entry, phase } = item;
  const c = useColors();
  const styles = useThemedStyles(makeStyles);
  const fallbackLight = useNativeFallbackLight();
  const reduced = usePrefersReducedMotion();
  const from = entry.position === 'top' ? -8 : 8;
  const offset = useSharedValue(phase === 'visible' ? 0 : from);
  const opacity = useSharedValue(phase === 'visible' ? 1 : 0);
  useEffect(() => {
    const target = phase === 'visible' ? 1 : 0;
    offset.value = reduced
      ? target
        ? 0
        : from
      : withTiming(target ? 0 : from, { duration: motion.base });
    opacity.value = reduced
      ? target
      : withTiming(target, { duration: motion.base });
  }, [opacity, offset, from, phase, reduced]);
  const movement = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }],
  }));
  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const dotColor = dotColorFor(entry.kind, c);
  return (
    <Animated.View
      style={[
        styles.toast,
        fallbackLight && nativeFallbackStyles.floating,
        movement,
      ]}
    >
      <GlassLayer
        style={[
          styles.material,
          fallbackLight && nativeFallbackStyles.floatingBorder,
        ]}
      />
      {/* 原生材质祖先保持不透明；只有内容参与淡入淡出。 */}
      <Animated.View collapsable={false} style={[styles.content, animated]}>
        {dotColor ? (
          <View style={[styles.dot, { backgroundColor: dotColor }]} />
        ) : null}
        <Text style={styles.text} testID={childTestID(testID, 'text')}>
          {entry.message}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

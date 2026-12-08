import React from 'react';
import { Text, View } from 'react-native';
import { GlassLayer } from '../GlassLayer';
import {
  motion,
  useColors,
  usePrefersReducedMotion,
  useThemedStyles,
} from '../../../theme';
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
  const c = useColors();
  const styles = useThemedStyles(makeStyles);
  const reduced = usePrefersReducedMotion();
  const dotColor = dotColorFor(item.entry.kind, c);
  const animationStyle: React.CSSProperties = {
    opacity: item.phase === 'visible' ? 1 : 0,
    transition: reduced ? 'none' : `opacity ${motion.base}ms ease-out`,
  };
  return (
    <div style={animationStyle}>
      <View style={styles.toast}>
        <GlassLayer style={styles.material} />
        <View style={styles.content}>
          {dotColor ? (
            <View style={[styles.dot, { backgroundColor: dotColor }]} />
          ) : null}
          <Text style={styles.text} testID={childTestID(testID, 'text')}>
            {item.entry.message}
          </Text>
        </View>
      </View>
    </div>
  );
}

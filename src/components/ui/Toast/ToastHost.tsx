import React, { useEffect, useSyncExternalStore } from 'react';
import { AccessibilityInfo, AppState, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { space, useThemedStyles } from '../../../theme';
import { toastStore } from './toast';
import { makeStyles } from './styles';
import { ToastOverlay } from './ToastOverlay';
import { ToastRow } from './ToastRow';
import type { ToastHostProps, ToastPosition } from './types';

const positions: readonly ToastPosition[] = ['top', 'center', 'bottom'];

/** 应用根只挂一次。业务窗口不持有提示，也不接管或归还显示。 */
export function ToastHost({ testID }: ToastHostProps): React.JSX.Element {
  const items = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
    toastStore.getSnapshot
  );
  const styles = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') toastStore.discardExpired();
    });
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    for (const entry of toastStore.present()) {
      AccessibilityInfo.announceForAccessibility(entry.message);
    }
  }, [items]);
  const earliestExpiry = items.reduce(
    (earliest, item) => Math.min(earliest, item.expiresAt ?? Infinity),
    Infinity
  );
  return (
    <ToastOverlay
      active={items.length > 0}
      earliestExpiry={Number.isFinite(earliestExpiry) ? earliestExpiry : 0}
    >
      {positions.map((position) => {
        const group = items.filter((item) => item.entry.position === position);
        if (!group.length) return null;
        const placement =
          position === 'top'
            ? { top: insets.top + space[10] }
            : position === 'bottom'
              ? { bottom: insets.bottom + space[10] }
              : { top: 0, bottom: 0, justifyContent: 'center' as const };
        return (
          <View
            key={position}
            style={[styles.host, placement]}
            pointerEvents="none"
            testID={testID}
          >
            {group.map((item) => (
              <ToastRow key={item.entry.id} item={item} testID={testID} />
            ))}
          </View>
        );
      })}
    </ToastOverlay>
  );
}

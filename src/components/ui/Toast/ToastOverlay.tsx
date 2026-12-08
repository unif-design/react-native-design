import React from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import NativeToastOverlay from '../../../native/ToastOverlayView';

export function ToastOverlay({
  active,
  earliestExpiry,
  children,
}: React.PropsWithChildren<{ active: boolean; earliestExpiry: number }>) {
  const { width, height } = useWindowDimensions();
  return (
    <NativeToastOverlay
      active={active}
      earliestExpiry={earliestExpiry}
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { width, height }]}
    >
      {children}
    </NativeToastOverlay>
  );
}

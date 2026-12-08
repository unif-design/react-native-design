import React from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import NativeToastOverlay from '../../../native/ToastOverlayView';

export function ToastOverlay({
  active,
  children,
}: React.PropsWithChildren<{ active: boolean }>) {
  const { width, height } = useWindowDimensions();
  return (
    <NativeToastOverlay
      active={active}
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { width, height }]}
    >
      {children}
    </NativeToastOverlay>
  );
}

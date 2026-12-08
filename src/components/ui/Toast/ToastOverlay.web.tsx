/// <reference lib="dom" />
import React from 'react';
import { createPortal } from 'react-dom';
import { webOverlayStyle } from './styles';

export function ToastOverlay({
  active,
  children,
}: React.PropsWithChildren<{ active: boolean }>) {
  if (!active || typeof document === 'undefined') return null;
  return createPortal(
    <div style={webOverlayStyle}>{children}</div>,
    document.body
  );
}

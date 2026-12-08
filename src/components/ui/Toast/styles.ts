import type { CSSProperties } from 'react';
import { StyleSheet } from 'react-native';
import type { ColorTokens } from '../../../theme';
import { fw, r, radius, space, type as t } from '../../../theme';
import type { ToastKind } from './types';

export const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    host: {
      // 定位(top/bottom/center)由 ToastHost 按 entry.position 注入,这里只留通用
      position: 'absolute',
      left: 0,
      right: 0,
      alignItems: 'center',
      gap: space[2],
      zIndex: 200,
    },
    toast: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      backgroundColor: 'transparent',
      overflow: 'hidden',
      borderRadius: radius.md,
      paddingHorizontal: space[6],
      paddingVertical: space[4],
      maxWidth: '85%',
    },
    material: { borderRadius: radius.md },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      flexShrink: 1,
    },
    dot: {
      // 6×6 视觉原子:dot 直径/圆角无语义 token,保留 r() 缩放原始值
      width: r(6),
      height: r(6),
      borderRadius: r(3),
    },
    text: {
      color: c.foreground,
      fontSize: t.sm,
      fontWeight: fw.medium,
      flexShrink: 1,
    },
  });

/** kind → dot 颜色派生(返 style 值,§8 入 styles.ts)。
 *  info 无圆点(返 null),success / error 走对应 status token。 */
export function dotColorFor(kind: ToastKind, c: ColorTokens): string | null {
  switch (kind) {
    case 'success':
      return c.success;
    case 'error':
      return c.error;
    case 'info':
      return null;
  }
}

export const webOverlayStyle: CSSProperties = {
  position: 'fixed',
  inset: 0,
  pointerEvents: 'none',
  zIndex: 2147483647,
};

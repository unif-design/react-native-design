import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { fixed, useColors, useThemedStyles } from '../../../theme';
import { createLogger } from '../../../utils/logger';
import { IconButton } from '../IconButton';
import { GlassLayer } from '../GlassLayer';
import { classifyNavBarSlot, type NavBarSlotClassification } from './isSlot';
import { makeStyles } from './styles';
import type { NavBarAction, NavBarProps } from './types';

const log = createLogger('NavBar');

/** NavBarAction → IconButton(variant='ghost' + 外部 tint)。 */
function renderSlot(slot: NavBarAction, tint: string) {
  return (
    <IconButton
      icon={slot.icon}
      onPress={slot.onPress}
      variant="ghost"
      color={tint}
      accessibilityLabel={slot.accessibilityLabel}
    />
  );
}

/** left / right slot:NavBarAction → IconButton,已归一化 display node → 原样。 */
function resolveSlot(
  slot: NavBarSlotClassification,
  tint: string
): React.ReactNode {
  if (slot.kind === 'action') return renderSlot(slot.action, tint);
  if (slot.kind === 'node') return slot.node;
  return null;
}

/**
 * 安全区归属：NavBar **不**内置 top safe-area inset。
 * 宿主页面负责处理（推荐做法：在屏幕根容器或 Stack.Screen header 里
 * 用 `<SafeAreaView edges={['top']}>` 包住 NavBar，或配合
 * `react-navigation` 的 `headerStatusBarHeight` 选项）。
 * 这样 NavBar 可在任何场景复用（modal、底部抽屉 header 等不需要 top inset）。
 */
export function NavBar({
  title,
  subtitle,
  left,
  right,
  children,
  variant = 'transparent',
  style,
  testID,
}: NavBarProps) {
  const c = useColors();
  const styles = useThemedStyles(makeStyles);
  const [leftWidth, setLeftWidth] = useState(0);
  const [rightWidth, setRightWidth] = useState(0);
  // 只测量内部动作内容，左右按较宽一侧留白，避免留白反过来影响测量。
  const sideWidth = Math.max(fixed.hitTarget, leftWidth, rightWidth);
  const isBrand = variant === 'brand';
  const isTransparent = variant === 'transparent';
  const leftSlot = classifyNavBarSlot(left);
  const rightSlot = classifyNavBarSlot(right);
  const contentSlot = classifyNavBarSlot(children);
  const warnedInvalidSlot = useRef(false);
  const hasInvalidSlot =
    leftSlot.kind === 'invalid' ||
    rightSlot.kind === 'invalid' ||
    contentSlot.kind === 'invalid';
  useEffect(() => {
    if (hasInvalidSlot && !warnedInvalidSlot.current) {
      warnedInvalidSlot.current = true;
      log.warn('忽略无效的 NavBar action；请传 NavBarAction 或 ReactNode');
    }
  }, [hasInvalidSlot]);
  // brand 实底白字;default + transparent 都走深字(transparent 用在浅色
  // hero 渐变之上,白字看不清)。后续若有"相机 / 地图"等深色浮层场景需要
  // 白字 transparent navbar,再加 'transparentLight' variant。
  const tint = isBrand ? c.onPrimary : c.foreground;
  const subtint = isBrand ? c.onPrimaryMuted : c.foregroundSubtle;
  return (
    <View
      style={[
        styles.bar,
        isBrand && styles.barBrand,
        isTransparent && styles.barTransparent,
        style,
      ]}
      testID={testID}
    >
      {!isBrand && !isTransparent ? <GlassLayer /> : null}
      {children !== undefined ? (
        resolveSlot(contentSlot, tint)
      ) : (
        <>
          <View style={[styles.side, { width: sideWidth }]}>
            <View
              style={styles.sideContent}
              onLayout={({ nativeEvent }) =>
                setLeftWidth(nativeEvent.layout.width)
              }
            >
              {resolveSlot(leftSlot, tint)}
            </View>
          </View>
          <View style={styles.center}>
            <Text
              style={[styles.title, { color: tint }]}
              numberOfLines={1}
              accessibilityRole="header"
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                style={[styles.subtitle, { color: subtint }]}
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
          <View style={[styles.side, styles.sideRight, { width: sideWidth }]}>
            <View
              style={styles.sideContent}
              onLayout={({ nativeEvent }) =>
                setRightWidth(nativeEvent.layout.width)
              }
            >
              {resolveSlot(rightSlot, tint)}
            </View>
          </View>
        </>
      )}
    </View>
  );
}

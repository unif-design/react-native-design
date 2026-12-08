import * as LiquidGlass from '@callstack/liquid-glass';
import React from 'react';
import { act, cleanup, render } from '@testing-library/react-native';
import {
  AccessibilityInfo,
  AppState,
  Platform,
  StyleSheet,
} from 'react-native';
import { ThemeProvider, toast, motion, space } from '@unif/react-native-design';
import { ToastHost } from '../../../src/components/ui/Toast/ToastHost';

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  const drain = render(
    <ThemeProvider>
      <ToastHost />
    </ThemeProvider>
  );
  act(() => jest.runAllTimers());
  drain.unmount();
  cleanup();
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test.each(['top', 'center', 'bottom'] as const)(
  '全局提示按 %s 定位并独立结束',
  (position) => {
    const page = render(
      <ThemeProvider>
        <ToastHost testID="toast" />
      </ThemeProvider>
    );
    act(() => toast({ message: '提示', position, duration: 1000 }));
    const style = StyleSheet.flatten(page.getByTestId('toast').props.style);
    expect(position === 'center' ? style.justifyContent : style[position]).toBe(
      position === 'center' ? 'center' : space[10]
    );
    act(() => jest.advanceTimersByTime(1000 + motion.base));
    expect(page.queryByText('提示')).toBeNull();
  }
);

test('两条相同位置的提示同时按触发顺序呈现，各自到期', () => {
  const page = render(
    <ThemeProvider>
      <ToastHost testID="toast" />
    </ThemeProvider>
  );
  act(() => toast({ message: '第一条', duration: 1000 }));
  act(() => jest.advanceTimersByTime(500));
  act(() => toast({ message: '第二条', duration: 1000 }));
  expect(
    page.getAllByTestId('toast-text').map((row) => row.props.children)
  ).toEqual(['第一条', '第二条']);
  act(() => jest.advanceTimersByTime(500 + motion.base));
  expect(page.queryByText('第一条')).toBeNull();
  expect(page.getByText('第二条')).toBeTruthy();
  act(() => jest.advanceTimersByTime(500));
  expect(page.queryByText('第二条')).toBeNull();
});

test('显示层重挂继续原提示，计时和读屏只执行一次', () => {
  const announce = jest
    .spyOn(AccessibilityInfo, 'announceForAccessibility')
    .mockClear();
  const first = render(
    <ThemeProvider>
      <ToastHost />
    </ThemeProvider>
  );
  act(() => toast({ message: '继续显示', duration: 1000 }));
  act(() => jest.advanceTimersByTime(600));
  first.unmount();
  const next = render(
    <ThemeProvider>
      <ToastHost />
    </ThemeProvider>
  );
  expect(next.getByText('继续显示')).toBeTruthy();
  expect(announce).toHaveBeenCalledTimes(1);
  act(() => jest.advanceTimersByTime(400 + motion.base));
  expect(next.queryByText('继续显示')).toBeNull();
});

test('调用方卸载不结束提示；没有显示层时已经显示的提示也会到期', () => {
  function Sender() {
    React.useEffect(() => {
      toast({ message: '组件已发出', duration: 500 });
    }, []);
    return null;
  }
  const page = render(
    <ThemeProvider>
      <Sender />
      <ToastHost />
    </ThemeProvider>
  );
  page.rerender(
    <ThemeProvider>
      <ToastHost />
    </ThemeProvider>
  );
  expect(page.getByText('组件已发出')).toBeTruthy();
  page.unmount();
  act(() => jest.advanceTimersByTime(500 + motion.base));
  const next = render(
    <ThemeProvider>
      <ToastHost />
    </ThemeProvider>
  );
  expect(next.queryByText('组件已发出')).toBeNull();
});

test.each(['top', 'center', 'bottom'] as const)(
  '原生 %s 提示首次、多条并存及退场后重挂时不淡化玻璃祖先',
  async (position) => {
    jest
      .spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled')
      .mockResolvedValue(false);
    jest.replaceProperty(
      LiquidGlass as { isLiquidGlassSupported: boolean },
      'isLiquidGlassSupported',
      true
    );
    const page = render(
      <ThemeProvider>
        <ToastHost testID="material-toast" />
      </ThemeProvider>
    );
    await act(async () => {});

    const expectMaterial = () => {
      const materials = page.UNSAFE_getAllByType(LiquidGlass.LiquidGlassView);
      for (const material of materials) {
        expect(material.props.effect).toBe('regular');
        // UIVisualEffectView 要求自身及祖先 alpha 为 1，前景可以独立淡化。
        let node = material;
        while (node.parent) {
          node = node.parent;
          const style = StyleSheet.flatten(node.props.style);
          expect(style?.opacity ?? 1).toBe(1);
        }
      }
    };

    act(() => toast({ message: '首次提示', position }));
    expectMaterial();
    act(() => jest.advanceTimersByTime(1000));
    act(() => toast({ message: '追加提示', position }));
    expect(page.getByText('首次提示')).toBeTruthy();
    expectMaterial();
    act(() => jest.advanceTimersByTime(3000 + motion.base));
    expect(page.queryByTestId('material-toast')).toBeNull();
    expect(
      page.UNSAFE_queryAllByType(LiquidGlass.LiquidGlassView)
    ).toHaveLength(0);
    act(() => jest.advanceTimersByTime(1000));
    act(() => toast({ message: '间隔后首次', position }));
    expectMaterial();
  }
);

test('减少动效时多条提示仍按各自时长退出', () => {
  const reanimated =
    require('react-native-reanimated') as typeof import('react-native-reanimated');
  jest.spyOn(reanimated, 'useReducedMotion').mockReturnValue(true);
  const page = render(
    <ThemeProvider>
      <ToastHost />
    </ThemeProvider>
  );
  act(() => {
    toast({ message: '短提示', duration: 300 });
    toast({ message: '长提示', duration: 1000 });
  });
  act(() => jest.advanceTimersByTime(300 + motion.base));
  expect(page.queryByText('短提示')).toBeNull();
  expect(page.getByText('长提示')).toBeTruthy();
  act(() => jest.advanceTimersByTime(1000));
  expect(page.queryByText('长提示')).toBeNull();
});

test('字符串公开调用保留默认位置和三秒时长', () => {
  const page = render(
    <ThemeProvider>
      <ToastHost testID="toast" />
    </ThemeProvider>
  );
  act(() => toast('默认提示'));
  expect(page.getByText('默认提示')).toBeTruthy();
  expect(StyleSheet.flatten(page.getByTestId('toast').props.style).bottom).toBe(
    space[10]
  );
  act(() => jest.advanceTimersByTime(2999));
  expect(page.getByText('默认提示')).toBeTruthy();
  act(() => jest.advanceTimersByTime(1 + motion.base));
  expect(page.queryByText('默认提示')).toBeNull();
});

test('Android 回前台时只保留仍有效的提示', () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  const subscription = jest.spyOn(AppState, 'addEventListener');
  const page = render(
    <ThemeProvider>
      <ToastHost />
    </ThemeProvider>
  );
  const change = subscription.mock.calls[0]![1];
  const remove = jest.spyOn(subscription.mock.results[0]!.value, 'remove');
  act(() => {
    toast({ message: '后台到期', duration: 3000 });
    toast({ message: '回来仍有效', duration: 8000 });
  });

  act(() => change('background'));
  jest.setSystemTime(Date.now() + 5000);
  act(() => change('active'));

  expect(page.queryByText('后台到期')).toBeNull();
  expect(page.getByText('回来仍有效')).toBeTruthy();

  page.unmount();
  expect(remove).toHaveBeenCalledTimes(1);
});

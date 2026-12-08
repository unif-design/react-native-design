import React from 'react';
import { render, cleanup } from '@testing-library/react-native';
import { createPortal } from 'react-dom';
import { Text } from 'react-native';
import { ThemeProvider } from '@unif/react-native-design';
import { ToastOverlay } from '../../../src/components/ui/Toast/ToastOverlay.web';
import { ToastRow } from '../../../src/components/ui/Toast/ToastRow.web';

// 只替换浏览器挂载边界；定位、显隐和内容使用真实 Web 组件。
jest.mock('react-dom', () => ({ createPortal: jest.fn((node) => node) }));
afterEach(() => {
  cleanup();
  jest.restoreAllMocks();
  Reflect.deleteProperty(globalThis, 'document');
});

test('没有提示或在 SSR 中时不创建 portal；活动提示挂到 document.body', () => {
  const page = render(
    <ToastOverlay active>
      <Text>提示</Text>
    </ToastOverlay>
  );
  expect(page.queryByText('提示')).toBeNull();
  const body = {};
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { body },
  });
  page.rerender(
    <ToastOverlay active={false}>
      <Text>提示</Text>
    </ToastOverlay>
  );
  expect(page.queryByText('提示')).toBeNull();
  page.rerender(
    <ToastOverlay active>
      <Text>提示</Text>
    </ToastOverlay>
  );
  expect(page.getByText('提示')).toBeTruthy();
  expect(createPortal).toHaveBeenLastCalledWith(expect.anything(), body);
  expect(page.UNSAFE_root.findByType('div' as never).props.style).toMatchObject(
    { position: 'fixed', pointerEvents: 'none' }
  );
});

test.each([false, true])('Web 内容遵循独立状态和减少动效=%s', (reduced) => {
  const reanimated =
    require('react-native-reanimated') as typeof import('react-native-reanimated');
  jest.spyOn(reanimated, 'useReducedMotion').mockReturnValue(reduced);
  const entry = {
    id: 1,
    message: '网页提示',
    duration: 1000,
    position: 'top' as const,
    kind: 'success' as const,
  };
  const expiresAt = 1000;
  const page = render(
    <ThemeProvider>
      <ToastRow item={{ entry, expiresAt, phase: 'visible' }} />
    </ThemeProvider>
  );
  expect(page.getByText('网页提示')).toBeTruthy();
  expect(page.UNSAFE_root.findByType('div' as never).props.style.opacity).toBe(
    1
  );
  expect(
    page.UNSAFE_root.findByType('div' as never).props.style.transition ===
      'none'
  ).toBe(reduced);
  page.rerender(
    <ThemeProvider>
      <ToastRow
        item={{
          entry: { ...entry, kind: 'info' },
          expiresAt,
          phase: 'exiting',
        }}
      />
    </ThemeProvider>
  );
  expect(page.UNSAFE_root.findByType('div' as never).props.style.opacity).toBe(
    0
  );
});

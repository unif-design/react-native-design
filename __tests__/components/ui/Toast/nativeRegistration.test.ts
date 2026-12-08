import { afterEach, expect, jest, test } from '@jest/globals';

const key = Symbol.for('@unif/react-native-design/ToastOverlay');
const runtime = globalThis as typeof globalThis & { [key]?: unknown };
afterEach(() => {
  delete runtime[key];
  jest.resetModules();
});

test('热更新重新执行生成的模块时，复用同一原生注册', () => {
  jest.resetModules();
  delete runtime[key];
  const get = jest.fn(
    (_name: string, _config: () => unknown) => 'UnifToastOverlay'
  );
  jest.doMock(
    'react-native/Libraries/NativeComponent/NativeComponentRegistry',
    () => ({ get })
  );
  const first = require('../../../../src/native/ToastOverlayView').default;
  jest.resetModules();
  const second = require('../../../../src/native/ToastOverlayView').default;
  expect(first).toBe(second);
  expect(get).toHaveBeenCalledTimes(1);
  expect(get).toHaveBeenCalledWith('UnifToastOverlay', expect.any(Function));
  const config = (get.mock.calls[0] as unknown as [string, () => unknown])[1]();
  expect(config).toEqual({
    uiViewClassName: 'UnifToastOverlay',
    validAttributes: { active: true, earliestExpiry: true },
  });
});

test('正式原生声明与热更新安全入口指向同一原生组件', () => {
  jest.resetModules();
  delete runtime[key];
  const get = jest.fn((_name: string, config: () => unknown) => config());
  jest.doMock(
    'react-native/Libraries/NativeComponent/NativeComponentRegistry',
    () => ({ get })
  );
  const formal =
    require('../../../../src/native/UnifToastOverlayNativeComponent').default;
  const registered = require('../../../../src/native/ToastOverlayView').default;
  expect(registered.uiViewClassName).toBe(formal.displayName);
  expect(registered.validAttributes).toEqual({
    active: true,
    earliestExpiry: true,
  });
  expect(get).toHaveBeenCalledTimes(1);
});

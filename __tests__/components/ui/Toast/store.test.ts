import { beforeEach, afterEach, test, expect, jest } from '@jest/globals';
import { createToastStore } from '../../../../src/components/ui/Toast/store';
import type { ToastEntry } from '../../../../src/components/ui/Toast/types';

const entry = (id: number, duration = 1000): ToastEntry => ({
  id,
  message: `提示${id}`,
  kind: 'info',
  position: 'top',
  duration,
});

beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(() => {
  jest.useRealTimers();
});

test('同时发出的提示按顺序保留，不覆盖或串行等待', () => {
  const store = createToastStore();
  store.publish(entry(1));
  store.publish(entry(2));
  expect(store.getSnapshot().map((item) => item.entry.id)).toEqual([1, 2]);
  expect(store.present()).toEqual([entry(1), entry(2)]);
  expect(store.getSnapshot().map((item) => item.phase)).toEqual([
    'visible',
    'visible',
  ]);
});

test('未呈现不计时；每条从首次呈现起独立到期', () => {
  const store = createToastStore();
  store.publish(entry(1, 1000));
  jest.advanceTimersByTime(5000);
  expect(store.getSnapshot()).toHaveLength(1);
  store.present();
  jest.advanceTimersByTime(400);
  store.publish(entry(2, 1000));
  store.present();
  jest.advanceTimersByTime(600);
  expect(store.getSnapshot().map((item) => item.phase)).toEqual([
    'exiting',
    'visible',
  ]);
  jest.advanceTimersByTime(400);
  expect(store.getSnapshot().map((item) => item.entry.id)).toEqual([2]);
  expect(store.getSnapshot()[0]?.phase).toBe('exiting');
  jest.runAllTimers();
  expect(store.getSnapshot()).toEqual([]);
});

test('取消订阅和重新呈现不会重新计时或重新播报', () => {
  const store = createToastStore();
  const listener = jest.fn();
  const unsubscribe = store.subscribe(listener);
  store.publish(entry(1));
  expect(store.present()).toEqual([entry(1)]);
  jest.advanceTimersByTime(500);
  unsubscribe();
  const stop = store.subscribe(listener);
  expect(store.present()).toEqual([]);
  jest.advanceTimersByTime(500);
  expect(store.getSnapshot()[0]?.phase).toBe('exiting');
  jest.runAllTimers();
  expect(store.getSnapshot()).toEqual([]);
  stop();
});

test('中间提示先结束，其余顺序不变；相同文字仍是独立提示', () => {
  const store = createToastStore();
  store.publish(entry(1, 2000));
  store.publish(entry(2, 100));
  store.publish({ ...entry(3, 2000), message: '提示1' });
  store.present();
  jest.advanceTimersByTime(500);
  expect(store.getSnapshot().map((item) => item.entry.id)).toEqual([1, 3]);
  jest.runAllTimers();
});

test('恢复时移除到期提示，保留未到期和未呈现条目', () => {
  const store = createToastStore();
  store.publish(entry(1, 3000));
  store.publish(entry(2, 8000));
  store.present();
  store.publish(entry(3, 10000));

  // Android 退到后台时 JS 定时器可能未执行，但真实时间已走过短提示的期限。
  jest.setSystemTime(Date.now() + 5000);
  store.discardExpired();
  expect(
    store.getSnapshot().map((item) => [item.entry.id, item.phase])
  ).toEqual([
    [2, 'visible'],
    [3, 'pending'],
  ]);

  const current = store.getSnapshot();
  store.discardExpired();
  expect(store.getSnapshot()).toBe(current);
  expect(store.present()).toEqual([entry(3, 10000)]);

  // 恢复后迟到的短提示计时回调不会更新队列或重新显示条目。
  const resumed = store.getSnapshot();
  jest.advanceTimersByTime(3000);
  expect(store.getSnapshot()).toBe(resumed);
});

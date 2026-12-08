import { motion } from '../../../theme/tokens';
import type { ToastEntry } from './types';

export type ToastItem = {
  entry: ToastEntry;
  phase: 'pending' | 'visible' | 'exiting';
};

/** 每条提示的计时属于全局运行时，不属于发起组件或显示窗口。 */
export function createToastStore() {
  let items: readonly ToastItem[] = [];
  const listeners = new Set<() => void>();
  const update = (next: readonly ToastItem[]) => {
    items = next;
    listeners.forEach((listener) => listener());
  };
  return {
    getSnapshot: () => items,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    publish(entry: ToastEntry) {
      update([...items, { entry, phase: 'pending' }]);
    },
    /** 显示层提交后启动新条目的时间，并只为这些条目取得播报资格。 */
    present(): ToastEntry[] {
      const pending = items.filter((item) => item.phase === 'pending');
      if (!pending.length) return [];
      update(
        items.map((item) =>
          item.phase === 'pending' ? { ...item, phase: 'visible' } : item
        )
      );
      for (const { entry } of pending) {
        setTimeout(() => {
          update(
            items.map((item) =>
              item.entry.id === entry.id ? { ...item, phase: 'exiting' } : item
            )
          );
          setTimeout(
            () => update(items.filter((item) => item.entry.id !== entry.id)),
            motion.base
          );
        }, entry.duration);
      }
      return pending.map((item) => item.entry);
    },
  };
}

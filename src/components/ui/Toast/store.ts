import { motion } from '../../../theme/tokens';
import type { ToastEntry } from './types';

export type ToastItem = { entry: ToastEntry } & (
  | { phase: 'pending'; expiresAt?: never }
  | { phase: 'visible' | 'exiting'; expiresAt: number }
);

/** 每条提示的计时属于全局运行时，不属于发起组件或显示窗口。 */
export function createToastStore() {
  let items: readonly ToastItem[] = [];
  const listeners = new Set<() => void>();
  const update = (next: readonly ToastItem[]) => {
    items = next;
    listeners.forEach((listener) => listener());
  };
  const retain = (keep: (item: ToastItem) => boolean) => {
    const remaining = items.filter(keep);
    if (remaining.length !== items.length) update(remaining);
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
    /** Android 后台可能暂停 JS 定时器，恢复时按到期时间清理。 */
    discardExpired() {
      const now = Date.now();
      retain((item) => item.phase === 'pending' || item.expiresAt > now);
    },
    /** 显示层提交后启动新条目的时间，并只为这些条目取得播报资格。 */
    present(): ToastEntry[] {
      const pending = items.filter((item) => item.phase === 'pending');
      if (!pending.length) return [];
      const presentedAt = Date.now();
      update(
        items.map((item) =>
          item.phase === 'pending'
            ? {
                ...item,
                phase: 'visible',
                expiresAt: presentedAt + item.entry.duration,
              }
            : item
        )
      );
      for (const { entry } of pending) {
        setTimeout(() => {
          if (!items.some((item) => item.entry.id === entry.id)) return;
          update(
            items.map((item) =>
              item.entry.id === entry.id && item.phase === 'visible'
                ? { ...item, phase: 'exiting' }
                : item
            )
          );
          setTimeout(
            () => retain((item) => item.entry.id !== entry.id),
            motion.base
          );
        }, entry.duration);
      }
      return pending.map((item) => item.entry);
    },
  };
}

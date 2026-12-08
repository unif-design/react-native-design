/** 全局 Toast 入口：归一化参数后追加提示，显示与调用组件的生命周期无关。 */
import { createLogger } from '../../../utils/logger';
import { createToastStore } from './store';
import type { ToastEntry, ToastInput, ToastKind } from './types';

const log = createLogger('toast');

export const toastStore = createToastStore();

let _id = 0;

const DEFAULT_DURATION = 3000;
// [L-55] duration 合法域:[1, 2^31)。INT32_MAX = 2^31-1 = 2147483647,
// setTimeout 内部用 int32 存储,超出会溢出变成 0 立即触发。
const MAX_DURATION = 2147483647;

/** [L-55] 钳制 duration 到 [1, 2^31),域外回落 DEFAULT_DURATION 并 dev warn。 */
function clampDuration(raw: number | undefined): number {
  if (raw == null) return DEFAULT_DURATION;
  if (!Number.isFinite(raw) || raw < 1 || raw >= MAX_DURATION) {
    log.warn(
      `toast duration(${raw}) 超出合法域 [1, 2^31),已回落 ${DEFAULT_DURATION}ms。`
    );
    return DEFAULT_DURATION;
  }
  return Math.trunc(raw);
}

function emit(input: ToastInput, kind: ToastKind) {
  const entry: ToastEntry =
    typeof input === 'string'
      ? {
          id: ++_id,
          message: input,
          kind,
          duration: DEFAULT_DURATION,
          position: 'bottom',
        }
      : {
          id: ++_id,
          message: input.message,
          kind: input.kind ?? kind,
          duration: clampDuration(input.duration),
          position: input.position ?? 'bottom',
        };
  // 未挂 <ToastHost /> 是**受支持路径**:消息按顺序保留，Host 挂上后呈现。
  // 故这里不告警 —— 启动早期的 toast 本来就可能先于 Host。
  toastStore.publish(entry);
}

/** 应用根挂一次 ToastHost；所有调用依次追加，分别计时。 */
export const toast = Object.assign((input: ToastInput) => emit(input, 'info'), {
  info: (input: ToastInput) => emit(input, 'info'),
  success: (input: ToastInput) => emit(input, 'success'),
  error: (input: ToastInput) => emit(input, 'error'),
});

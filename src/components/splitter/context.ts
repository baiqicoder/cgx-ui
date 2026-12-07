import type { ComputedRef, InjectionKey, Ref } from 'vue'

export interface SplitterContext {
  /** 水平 = 左右分割，垂直 = 上下分割 */
  direction: ComputedRef<'horizontal' | 'vertical'>
  /** 每块占比（%） */
  sizes: Ref<number[]>
  /** 已注册的块数 */
  count: Ref<number>
  /** 每块最小占比 */
  minSize: ComputedRef<number>
  /** 注册一块，返回下标 */
  register: () => number
  /** 拖拽开始 / 移动 / 结束 */
  startDrag: (index: number, event: PointerEvent) => void
}

export const SPLITTER_CONTEXT_KEY: InjectionKey<SplitterContext> = Symbol('cgx-splitter')

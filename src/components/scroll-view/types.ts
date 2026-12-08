/** 滚动方向 */
export type ScrollViewDirection = 'vertical' | 'horizontal' | 'both'

/** 滚动条模式 */
export type ScrollViewScrollbarMode = 'hover' | 'always' | 'hidden'

/** 滚动状态快照（scroll 事件与 getState() 的返回值） */
export interface ScrollViewState {
  scrollTop: number
  scrollLeft: number
  scrollHeight: number
  scrollWidth: number
  clientHeight: number
  clientWidth: number
  /** 纵向滚动进度 0 ~ 1 */
  progress: number
  atTop: boolean
  atBottom: boolean
  atLeft: boolean
  atRight: boolean
}

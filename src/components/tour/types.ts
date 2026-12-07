export type TourPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface TourStep {
  /** 目标元素选择器，留空表示居中展示 */
  target?: string
  title: string
  description?: string
  placement?: TourPlacement
  /** 卡片宽度 */
  width?: number
}

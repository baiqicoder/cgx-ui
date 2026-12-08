/** 一条弹幕 */
export interface BarrageItem {
  /** 弹幕文本 */
  text: string
  /** 这条弹幕的文字颜色 */
  color?: string
  /** 左侧图标名 */
  icon?: string
  /**
   * 这条弹幕自己的速度（px/s），不填用组件 speed。
   * 整条轨道是一排在匀速平移，所以实际取同轨道内各项 speed 的平均值。
   */
  speed?: number
}

/** 弹幕数据源：字符串或对象 */
export type BarrageSource = string | BarrageItem

/** 数字滚动动画效果 */
export type CountToEffect =
  /** 数值补间：数字直接变化，最省性能 */
  | 'count'
  /** 逐位滚动：每一位独立滚动，里程表 / 老虎机手感（默认） */
  | 'roll'
  /** 翻牌：数字变化时 3D 翻转 */
  | 'flip'

/** 缓动曲线 */
export type CountToEasing =
  | 'linear'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut'
  | 'easeOutCubic'
  | 'easeOutExpo'
  | 'easeOutBack'
  | 'easeOutElastic'

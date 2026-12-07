/** 栅格列尺寸：span 占几格（共 24），offset 左偏移 */
export interface ColSize {
  span?: number
  offset?: number
  push?: number
  pull?: number
}

/** 响应式断点 */
export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'

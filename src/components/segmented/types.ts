export type SegmentedValue = string | number

export interface SegmentedOption {
  label: string
  value: SegmentedValue
  disabled?: boolean
  /** 内置图标名 */
  icon?: string
}

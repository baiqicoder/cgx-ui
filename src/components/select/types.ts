export type SelectValue = string | number | boolean

export interface SelectOption {
  label: string
  value: SelectValue
  disabled?: boolean
  /** 分组名，相同 group 的选项会归到一组 */
  group?: string
  /** 右侧附加说明 */
  description?: string
}

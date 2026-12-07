export interface CommandItem {
  /** 唯一标识 */
  id: string
  label: string
  /** 副标题 / 说明 */
  description?: string
  /** 分组名 */
  group?: string
  /** 内置图标名 */
  icon?: string
  /** 额外搜索关键词 */
  keywords?: string[]
  /** 快捷键提示，如 ⌘K */
  shortcut?: string
  disabled?: boolean
}

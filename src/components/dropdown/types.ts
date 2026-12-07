export interface DropdownItem {
  key: string
  label: string
  /** 内置图标名 */
  icon?: string
  disabled?: boolean
  /** 渲染成分割线（此时 label 可省略） */
  divider?: boolean
  /** 危险操作（红色） */
  danger?: boolean
  /** 快捷键提示文字 */
  shortcut?: string
}

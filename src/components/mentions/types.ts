export interface MentionOption {
  /** 插入文本的值（不含 @） */
  value: string
  /** 显示名，缺省用 value */
  label?: string
  avatar?: string
  description?: string
  disabled?: boolean
}

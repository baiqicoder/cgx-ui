export interface DialogInputOptions {
  placeholder?: string
  defaultValue?: string
  /** 返回字符串表示错误信息，返回 false 表示不合法，返回 true / undefined 表示通过 */
  validator?: (value: string) => string | boolean | null | undefined
}

export interface DialogOptions {
  title?: string
  content?: string
  confirmText?: string
  cancelText?: string
  /** 是否显示取消按钮，默认 true */
  showCancel?: boolean
  width?: number
  centered?: boolean
  /** 点遮罩是否关闭，默认 false（需要明确选择） */
  maskClosable?: boolean
  /** 输入框模式 */
  input?: DialogInputOptions
  /** 确认前的钩子：返回 false 阻止关闭；返回 Promise 期间确认按钮 loading */
  beforeConfirm?: () => boolean | void | Promise<boolean | void>
}

export interface DialogHandle {
  close: () => void
}

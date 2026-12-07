export type MessageType = 'success' | 'error' | 'warning' | 'info' | 'loading'

export interface MessageItem {
  id: number
  type: MessageType
  message: string
  /** 毫秒，0 表示不自动关闭 */
  duration: number
  closable: boolean
  showIcon: boolean
}

export interface MessageOptions {
  duration?: number
  closable?: boolean
  showIcon?: boolean
}

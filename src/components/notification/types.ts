export type NotificationType = 'success' | 'error' | 'warning' | 'info'

export type NotificationPosition = 'topRight' | 'topLeft' | 'bottomRight' | 'bottomLeft'

export interface NotificationOptions {
  title?: string
  /** 正文，支持字符串 */
  description?: string
  type?: NotificationType
  /** 毫秒，0 表示不自动关闭 */
  duration?: number
  closable?: boolean
  showIcon?: boolean
  position?: NotificationPosition
  /** 点击通知本体回调 */
  onClick?: () => void
  /** 关闭回调 */
  onClose?: () => void
}

export interface NotificationItem extends NotificationOptions {
  id: number
}

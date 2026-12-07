import { reactive } from 'vue'

export type MessageType = 'info' | 'success' | 'warning' | 'error' | 'loading'

export interface MessageOptions {
  message: string
  type?: MessageType
  /** 自动关闭时间（ms），0 表示不自动关闭 */
  duration?: number
  closable?: boolean
  /** 自定义图标名 */
  icon?: string
}

export interface MessageItem extends MessageOptions {
  id: number
}

export interface MessageHandle {
  close: () => void
}

let seed = 0

/** 全局消息队列（用 reactive 而不是 ref 数组，避免整体替换带来的额外渲染） */
export const messageList = reactive<MessageItem[]>([])

const DEFAULT_DURATION = 2600

export function removeMessage(id: number) {
  const index = messageList.findIndex((m) => m.id === id)
  if (index > -1) messageList.splice(index, 1)
}

export function addMessage(options: MessageOptions | string): MessageHandle {
  const opts: MessageOptions = typeof options === 'string' ? { message: options } : options
  const id = ++seed
  const duration = opts.duration ?? DEFAULT_DURATION

  messageList.push({ id, type: 'info', ...opts })

  if (duration > 0) {
    setTimeout(() => removeMessage(id), duration)
  }

  return { close: () => removeMessage(id) }
}

export function clearAllMessages() {
  messageList.splice(0, messageList.length)
}

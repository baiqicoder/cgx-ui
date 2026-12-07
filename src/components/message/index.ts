import { createApp, h, reactive } from 'vue'
import MessageContainer from './MessageContainer.vue'
import type { MessageItem, MessageOptions, MessageType } from './types'

const items = reactive<MessageItem[]>([])
let host: HTMLElement | null = null
let seed = 0

function ensureHost() {
  if (host || typeof document === 'undefined') return
  host = document.createElement('div')
  host.className = 'cgx-message-host'
  document.body.appendChild(host)
  createApp({
    name: 'CgxMessageRoot',
    render: () => h(MessageContainer, { items, onClose: remove }),
  }).mount(host)
}

function remove(id: number) {
  const idx = items.findIndex((i) => i.id === id)
  if (idx > -1) items.splice(idx, 1)
}

/** 第二个参数既可以是毫秒数，也可以是选项对象 */
type OptionsArg = MessageOptions | number | undefined

/** 对象式调用：message({ message, type, duration, closable }) */
export interface MessageConfig extends MessageOptions {
  message: string
  type?: MessageType
}

const normalizeOptions = (options?: OptionsArg): MessageOptions =>
  typeof options === 'number' ? { duration: options } : (options ?? {})

function push(type: MessageType, content: string, options?: OptionsArg): number {
  ensureHost()
  const opts = normalizeOptions(options)
  const id = ++seed
  const item: MessageItem = {
    id,
    type,
    message: content,
    duration: opts.duration ?? 3000,
    closable: opts.closable ?? false,
    showIcon: opts.showIcon ?? true,
  }
  items.push(item)
  if (item.duration > 0) {
    setTimeout(() => remove(id), item.duration)
  }
  return id
}

export interface MessageApi {
  (content: string | MessageConfig, options?: OptionsArg): number
  success: (content: string, options?: OptionsArg) => number
  error: (content: string, options?: OptionsArg) => number
  warning: (content: string, options?: OptionsArg) => number
  info: (content: string, options?: OptionsArg) => number
  loading: (content: string, options?: OptionsArg) => number
  close: (id: number) => void
  closeAll: () => void
}

const base = (content: string | MessageConfig, options?: OptionsArg): number => {
  if (typeof content === 'string') return push('info', content, options)
  return push(content.type ?? 'info', content.message, content)
}

export const message: MessageApi = Object.assign(base, {
  success: (msg: string, options?: OptionsArg) => push('success', msg, options),
  error: (msg: string, options?: OptionsArg) => push('error', msg, options),
  warning: (msg: string, options?: OptionsArg) => push('warning', msg, options),
  info: (msg: string, options?: OptionsArg) => push('info', msg, options),
  loading: (msg: string, options?: OptionsArg) =>
    push('loading', msg, { duration: 0, ...normalizeOptions(options) }),
  close: remove,
  closeAll: () => {
    items.splice(0, items.length)
  },
})

export type { MessageItem, MessageOptions, MessageType }

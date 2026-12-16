import { createApp, h, reactive } from 'vue'
import MessageContainer from './MessageContainer.vue'
import { createTimerPool } from '../../utils/auto-timer'
import type { MessageItem, MessageOptions, MessageType } from './types'

const items = reactive<MessageItem[]>([])
const timers = createTimerPool()
let host: HTMLElement | null = null
let seed = 0
/** 同屏最多显示几条，0 = 不限 */
let maxCount = 0
/** 默认自动关闭时长（毫秒），0 = 不自动关闭 */
let defaultDuration = 3000

function ensureHost() {
  if (host || typeof document === 'undefined') return
  host = document.createElement('div')
  host.className = 'cgx-message-host'
  document.body.appendChild(host)
  createApp({
    name: 'CgxMessageRoot',
    render: () =>
      h(MessageContainer, {
        items,
        onClose: remove,
        // 鼠标悬停时暂停倒计时，移开继续
        onPause: () => timers.pause(),
        onResume: () => timers.resume(),
      }),
  }).mount(host)
}

function remove(id: number) {
  timers.clear(id)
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
    duration: opts.duration ?? defaultDuration,
    closable: opts.closable ?? false,
    showIcon: opts.showIcon ?? true,
  }
  items.push(item)
  if (item.duration > 0) {
    timers.start(id, item.duration, () => remove(id))
  }
  // 超过上限时把最老的挤掉，避免连续刷屏把整个视口铺满
  if (maxCount > 0 && items.length > maxCount) {
    for (const stale of items.slice(0, items.length - maxCount)) remove(stale.id)
  }
  return id
}

export interface MessageGlobalConfig {
  /** 同屏最多显示几条，超出的把最老的挤掉；0 = 不限 */
  maxCount?: number
  /** 默认自动关闭时长（毫秒），0 = 不自动关闭 */
  duration?: number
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
  /** 全局配置：同屏最大条数 / 默认时长 */
  config: (options: MessageGlobalConfig) => void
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
    timers.clearAll()
    items.splice(0, items.length)
  },
  config: (options: MessageGlobalConfig) => {
    if (options.maxCount !== undefined) maxCount = Math.max(0, options.maxCount)
    if (options.duration !== undefined) defaultDuration = Math.max(0, options.duration)
  },
})

export type { MessageItem, MessageOptions, MessageType }

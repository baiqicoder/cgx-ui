import { createApp, h, reactive } from 'vue'
import NotificationContainer from './NotificationContainer.vue'
import { createTimerPool } from '../../utils/auto-timer'
import type { NotificationItem, NotificationOptions, NotificationType } from './types'

const items = reactive<NotificationItem[]>([])
const timers = createTimerPool()
let host: HTMLElement | null = null
let seed = 0

function ensureHost() {
  if (host || typeof document === 'undefined') return
  host = document.createElement('div')
  host.className = 'cgx-notification-host'
  document.body.appendChild(host)
  createApp({
    name: 'CgxNotificationRoot',
    render: () =>
      h(NotificationContainer, {
        items,
        onClose: remove,
        // 鼠标悬停时暂停倒计时，移开继续
        onPause: () => timers.pause(),
        onResume: () => timers.resume(),
        onClick: (id: number) => {
          const item = items.find((i) => i.id === id)
          item?.onClick?.()
        },
      }),
  }).mount(host)
}

function remove(id: number) {
  timers.clear(id)
  const idx = items.findIndex((i) => i.id === id)
  if (idx > -1) {
    const [removed] = items.splice(idx, 1)
    removed?.onClose?.()
  }
}

const DEFAULT_DURATION = 4500

function push(type: NotificationType, options: NotificationOptions | string): number {
  ensureHost()
  const opts: NotificationOptions = typeof options === 'string' ? { title: options } : options
  const id = ++seed
  const duration = opts.duration ?? DEFAULT_DURATION
  items.push({
    id,
    type,
    position: 'topRight',
    closable: true,
    ...opts,
  })
  if (duration > 0) timers.start(id, duration, () => remove(id))
  return id
}

export interface NotificationApi {
  (options: NotificationOptions | string): number
  success: (options: NotificationOptions | string) => number
  error: (options: NotificationOptions | string) => number
  warning: (options: NotificationOptions | string) => number
  info: (options: NotificationOptions | string) => number
  close: (id: number) => void
  closeAll: () => void
}

const base = (options: NotificationOptions | string) => push(options && typeof options === 'object' ? (options.type ?? 'info') : 'info', options)

export const notification: NotificationApi = Object.assign(base, {
  success: (o: NotificationOptions | string) => push('success', o),
  error: (o: NotificationOptions | string) => push('error', o),
  warning: (o: NotificationOptions | string) => push('warning', o),
  info: (o: NotificationOptions | string) => push('info', o),
  close: remove,
  closeAll: () => {
    timers.clearAll()
    items.splice(0, items.length)
  },
})

export type { NotificationItem, NotificationOptions, NotificationType }
export type { NotificationPosition } from './types'

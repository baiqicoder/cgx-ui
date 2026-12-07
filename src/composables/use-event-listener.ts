import { onBeforeUnmount, onMounted, watch, type Ref, type MaybeRefOrGetter, toValue } from 'vue'

type Target = MaybeRefOrGetter<EventTarget | null | undefined>
type Handler = (event: Event) => void
type Options = boolean | AddEventListenerOptions

/**
 * 声明式事件绑定：自动在挂载 / 卸载时处理，目标变化时自动迁移。
 * 默认 passive 的滚动 / 触摸类事件请显式传 { passive: true }。
 */
export function useEventListener(
  target: Target | Target[],
  event: string,
  handler: Handler,
  options?: Options,
) {
  const targets = Array.isArray(target) ? target : [target]

  const bind = (el: EventTarget | null | undefined, fn: Handler) => {
    if (!el) return () => {}
    el.addEventListener(event, fn, options)
    return () => el.removeEventListener(event, fn, options)
  }

  const unbinds: Array<() => void> = []

  const attach = () => {
    detach()
    for (const t of targets) {
      const el = toValue(t)
      if (el) unbinds.push(bind(el, handler))
    }
  }

  const detach = () => {
    while (unbinds.length) unbinds.pop()!()
  }

  onMounted(attach)
  watch(
    () => targets.map((t) => toValue(t)),
    attach,
    { flush: 'post' },
  )
  onBeforeUnmount(detach)

  return { detach }
}

/** 监听 window 尺寸变化 / 页面滚动（默认 passive，滚动性能友好） */
export function useWindowEvents(handler: () => void) {
  useEventListener(
    () => (typeof window === 'undefined' ? null : window),
    'resize',
    handler,
    { passive: true },
  )
  useEventListener(
    () => (typeof window === 'undefined' ? null : window),
    'scroll',
    handler,
    { passive: true, capture: true },
  )
}

export type { Ref }

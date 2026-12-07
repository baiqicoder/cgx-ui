import { onBeforeUnmount, onMounted, type Ref } from 'vue'

type MaybeEl = Ref<HTMLElement | null | undefined>

/**
 * 点击外部关闭。
 * 用 pointerdown 而不是 click，手感更跟手；捕获阶段触发，避免被内部 stopPropagation 拦掉。
 */
export function useClickOutside(
  targets: MaybeEl | MaybeEl[],
  handler: (event: PointerEvent) => void,
  enabled: Ref<boolean> | (() => boolean) = () => true,
) {
  const list = Array.isArray(targets) ? targets : [targets]

  const listener = (event: PointerEvent) => {
    const active = typeof enabled === 'function' ? enabled() : enabled.value
    if (!active) return
    const path = event.composedPath()
    for (const t of list) {
      const el = t.value
      if (el && path.includes(el)) return
    }
    handler(event)
  }

  onMounted(() => {
    if (typeof document === 'undefined') return
    document.addEventListener('pointerdown', listener, true)
  })

  onBeforeUnmount(() => {
    if (typeof document === 'undefined') return
    document.removeEventListener('pointerdown', listener, true)
  })
}

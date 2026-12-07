import { onBeforeUnmount, ref, type Ref } from 'vue'

/** 观察元素尺寸变化（比监听 window.resize 精确，也不会触发同步布局） */
export function useResizeObserver(
  target: Ref<HTMLElement | null | undefined>,
  callback: (rect: DOMRectReadOnly) => void,
) {
  let ro: ResizeObserver | null = null

  const stop = () => {
    ro?.disconnect()
    ro = null
  }

  const start = () => {
    stop()
    const el = target.value
    if (!el || typeof ResizeObserver === 'undefined') return
    ro = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) callback(entry.contentRect)
    })
    ro.observe(el)
  }

  // 由调用方在 onMounted / watch 中触发
  onBeforeUnmount(stop)

  return { start, stop }
}

/** 元素尺寸的响应式引用 */
export function useElementSize(target: Ref<HTMLElement | null | undefined>) {
  const width = ref(0)
  const height = ref(0)
  const { start, stop } = useResizeObserver(target, (rect) => {
    width.value = rect.width
    height.value = rect.height
  })
  return { width, height, start, stop }
}

import { computed, onBeforeUnmount, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'
import { rafThrottle } from '../utils'

export interface VirtualItem<T> {
  /** 在原始数组中的下标 */
  index: number
  item: T
  /** 相对列表顶部的偏移量 */
  top: number
}

export interface UseVirtualListOptions {
  /**
   * 固定行高（px）。固定行高让区间计算是 O(1)，这是高性能的前提。
   * 行高需要随状态变化时（比如 compact 模式）传 getter，例如 `() => (compact ? 18 : 22)`。
   */
  itemHeight: number | (() => number)
  /** 上下各多渲染几行，滚动时不留白 */
  overscan?: number
}

/**
 * 定高虚拟滚动。
 * 关键点：
 * 1. 固定行高 → 可见区间 O(1) 计算，不做二分、不累计前缀和；
 * 2. 滚动回调用 rAF 合帧，一帧最多一次计算；
 * 3. 容器高度用 ResizeObserver 观察，不读 offsetHeight（避免强制同步布局）。
 */
export function useVirtualList<T>(
  source: MaybeRefOrGetter<T[]>,
  options: UseVirtualListOptions,
) {
  const { overscan = 4 } = options

  /** 行高统一走这个，避免 0 行高导致除零 */
  const rowHeight = computed(() => {
    const raw = typeof options.itemHeight === 'function' ? options.itemHeight() : options.itemHeight
    return raw > 0 ? raw : 1
  })

  const containerRef = ref<HTMLElement | null>(null)
  const scrollTop = ref(0)
  const viewportHeight = ref(0)

  const items = computed(() => toValue(source))
  const totalHeight = computed(() => items.value.length * rowHeight.value)

  const startIndex = computed(() =>
    Math.max(0, Math.floor(scrollTop.value / rowHeight.value) - overscan),
  )

  const endIndex = computed(() => {
    const visibleCount = Math.ceil((viewportHeight.value || rowHeight.value) / rowHeight.value)
    return Math.min(
      items.value.length,
      Math.floor(scrollTop.value / rowHeight.value) + visibleCount + overscan,
    )
  })

  const visibleItems = computed<VirtualItem<T>[]>(() => {
    const start = startIndex.value
    const end = endIndex.value
    const list = items.value
    const h = rowHeight.value
    const out: VirtualItem<T>[] = []
    for (let i = start; i < end; i++) {
      out.push({ index: i, item: list[i], top: i * h })
    }
    return out
  })

  const offsetY = computed(() => startIndex.value * rowHeight.value)

  const onScroll = rafThrottle((event: Event) => {
    scrollTop.value = (event.target as HTMLElement).scrollTop
  })

  /**
   * 滚到指定下标。
   * 视口高度用缓存的 viewportHeight（ResizeObserver 维护），不读 clientHeight，
   * 避免每次调用都触发一次强制同步布局。
   */
  const scrollToIndex = (
    index: number,
    align: 'auto' | 'start' | 'center' = 'auto',
    smooth = false,
  ) => {
    const el = containerRef.value
    if (!el) return
    const h = rowHeight.value
    const vh = viewportHeight.value || el.clientHeight
    const top = index * h
    let target = el.scrollTop
    if (align === 'start') target = top
    else if (align === 'center') target = top - vh / 2 + h / 2
    else if (top < el.scrollTop) target = top
    else if (top + h > el.scrollTop + vh) target = top + h - vh
    if (target === el.scrollTop) return
    if (smooth && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: target, behavior: 'smooth' })
      return
    }
    el.scrollTop = target
    scrollTop.value = el.scrollTop
  }

  let ro: ResizeObserver | null = null

  watch(
    containerRef,
    (el) => {
      ro?.disconnect()
      ro = null
      if (!el) return
      viewportHeight.value = el.clientHeight
      scrollTop.value = el.scrollTop
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => {
          viewportHeight.value = el.clientHeight
        })
        ro.observe(el)
      }
    },
    { flush: 'post' },
  )

  onBeforeUnmount(() => {
    ro?.disconnect()
    ro = null
  })

  return {
    containerRef,
    onScroll,
    visibleItems,
    totalHeight,
    offsetY,
    startIndex,
    endIndex,
    viewportHeight,
    scrollTop,
    scrollToIndex,
  }
}

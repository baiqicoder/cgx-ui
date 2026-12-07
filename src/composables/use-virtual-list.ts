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
  /** 固定行高（px）。固定行高让区间计算是 O(1)，这是高性能的前提 */
  itemHeight: number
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
  const { itemHeight, overscan = 4 } = options

  const containerRef = ref<HTMLElement | null>(null)
  const scrollTop = ref(0)
  const viewportHeight = ref(0)

  const items = computed(() => toValue(source))
  const totalHeight = computed(() => items.value.length * itemHeight)

  const startIndex = computed(() =>
    Math.max(0, Math.floor(scrollTop.value / itemHeight) - overscan),
  )

  const endIndex = computed(() => {
    const visibleCount = Math.ceil((viewportHeight.value || itemHeight) / itemHeight)
    return Math.min(
      items.value.length,
      Math.floor(scrollTop.value / itemHeight) + visibleCount + overscan,
    )
  })

  const visibleItems = computed<VirtualItem<T>[]>(() => {
    const start = startIndex.value
    const end = endIndex.value
    const list = items.value
    const out: VirtualItem<T>[] = []
    for (let i = start; i < end; i++) {
      out.push({ index: i, item: list[i], top: i * itemHeight })
    }
    return out
  })

  const offsetY = computed(() => startIndex.value * itemHeight)

  const onScroll = rafThrottle((event: Event) => {
    scrollTop.value = (event.target as HTMLElement).scrollTop
  })

  const scrollToIndex = (index: number, align: 'auto' | 'start' | 'center' = 'auto') => {
    const el = containerRef.value
    if (!el) return
    const top = index * itemHeight
    if (align === 'start') el.scrollTop = top
    else if (align === 'center') el.scrollTop = top - el.clientHeight / 2 + itemHeight / 2
    else {
      if (top < el.scrollTop) el.scrollTop = top
      else if (top + itemHeight > el.scrollTop + el.clientHeight)
        el.scrollTop = top + itemHeight - el.clientHeight
    }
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

import { computed, onBeforeUnmount, onMounted, ref, toValue, watch, type CSSProperties, type MaybeRefOrGetter, type Ref } from 'vue'
import { rafThrottle } from '../utils'

export type Side = 'top' | 'bottom' | 'left' | 'right'
export type Align = 'start' | 'center' | 'end'
export type Placement = Side | `${Side}-${Exclude<Align, 'center'>}`

export interface UseFloatingOptions {
  reference: Ref<HTMLElement | null | undefined>
  floating: Ref<HTMLElement | null | undefined>
  placement?: MaybeRefOrGetter<Placement>
  /** 与触发元素的间距 */
  offset?: number
  /** 是否可见（不可见时不做测量，省性能） */
  visible: () => boolean
  /** 浮层宽度对齐触发元素（Select / Dropdown 常用） */
  matchWidth?: boolean
}

function splitPlacement(placement: Placement): { side: Side; align: Align } {
  const [side, align] = placement.split('-') as [Side, Align | undefined]
  return { side, align: align ?? 'center' }
}

/**
 * 轻量浮层定位（不引第三方库）。
 * 用 fixed 定位 + getBoundingClientRect，配合 rAF 合帧监听滚动 / 缩放；
 * 空间不足时自动翻转到对侧。
 */
export function useFloating(options: UseFloatingOptions) {
  const { reference, floating, visible, offset = 8, matchWidth = false } = options

  const coords = ref({ top: 0, left: 0 })
  const actualSide = ref<Side>('bottom')
  const actualAlign = ref<Align>('center')
  const floatingWidth = ref<number | undefined>(undefined)

  const update = () => {
    if (typeof window === 'undefined') return
    const refEl = reference.value
    const floatEl = floating.value
    if (!refEl || !floatEl) return

    const anchor = refEl.getBoundingClientRect()
    const size = floatEl.getBoundingClientRect()
    const { side, align } = splitPlacement(toValue(options.placement) ?? 'bottom')

    let finalSide = side

    // 自动翻转
    if (side === 'bottom' && anchor.bottom + offset + size.height > window.innerHeight) {
      if (anchor.top - offset - size.height > 0) finalSide = 'top'
    } else if (side === 'top' && anchor.top - offset - size.height < 0) {
      if (anchor.bottom + offset + size.height < window.innerHeight) finalSide = 'bottom'
    } else if (side === 'right' && anchor.right + offset + size.width > window.innerWidth) {
      if (anchor.left - offset - size.width > 0) finalSide = 'left'
    } else if (side === 'left' && anchor.left - offset - size.width < 0) {
      if (anchor.right + offset + size.width < window.innerWidth) finalSide = 'right'
    }

    let top = 0
    let left = 0

    if (finalSide === 'top' || finalSide === 'bottom') {
      top = finalSide === 'bottom' ? anchor.bottom + offset : anchor.top - size.height - offset
      if (align === 'start') left = anchor.left
      else if (align === 'end') left = anchor.right - size.width
      else left = anchor.left + anchor.width / 2 - size.width / 2
    } else {
      left = finalSide === 'right' ? anchor.right + offset : anchor.left - size.width - offset
      if (align === 'start') top = anchor.top
      else if (align === 'end') top = anchor.bottom - size.height
      else top = anchor.top + anchor.height / 2 - size.height / 2
    }

    // 贴边保护
    const margin = 6
    left = Math.min(Math.max(margin, left), window.innerWidth - size.width - margin)
    top = Math.min(Math.max(margin, top), window.innerHeight - size.height - margin)

    coords.value = { top: Math.round(top), left: Math.round(left) }
    actualSide.value = finalSide
    actualAlign.value = align
    if (matchWidth) floatingWidth.value = anchor.width
  }

  const scheduleUpdate = rafThrottle(update)

  const floatingStyle = computed<CSSProperties>(() => ({
    position: 'fixed',
    top: `${coords.value.top}px`,
    left: `${coords.value.left}px`,
    ...(matchWidth && floatingWidth.value ? { minWidth: `${floatingWidth.value}px` } : {}),
  }))

  const onWinEvent = () => scheduleUpdate()

  onMounted(() => {
    if (typeof window === 'undefined') return
    window.addEventListener('scroll', onWinEvent, { passive: true, capture: true })
    window.addEventListener('resize', onWinEvent, { passive: true })
  })

  onBeforeUnmount(() => {
    if (typeof window === 'undefined') return
    window.removeEventListener('scroll', onWinEvent, { capture: true })
    window.removeEventListener('resize', onWinEvent)
  })

  // 可见性 / 内容变化时重新定位
  watch(
    () => visible(),
    (on) => {
      if (on) requestAnimationFrame(update)
    },
    { flush: 'post' },
  )

  watch([reference, floating], () => {
    if (visible()) scheduleUpdate()
  })

  return { floatingStyle, actualSide, actualAlign, update, scheduleUpdate }
}

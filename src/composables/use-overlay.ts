import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import { getScrollbarWidth } from '../utils'

/** 全局计数：同时打开多个弹层时，只在最后一个关闭后恢复滚动 */
let lockCount = 0
let originalOverflow = ''
let originalPaddingRight = ''

function lock() {
  if (typeof document === 'undefined') return
  if (lockCount === 0) {
    const body = document.body
    originalOverflow = body.style.overflow
    originalPaddingRight = body.style.paddingRight
    const gap = getScrollbarWidth()
    body.style.overflow = 'hidden'
    if (gap > 0) body.style.paddingRight = `${gap}px`
  }
  lockCount += 1
}

function unlock() {
  if (typeof document === 'undefined') return
  lockCount = Math.max(0, lockCount - 1)
  if (lockCount === 0) {
    const body = document.body
    body.style.overflow = originalOverflow
    body.style.paddingRight = originalPaddingRight
  }
}

/** 锁定页面滚动（弹窗 / 抽屉打开时用） */
export function useScrollLock(active: Ref<boolean> | (() => boolean)) {
  let locked = false
  const get = () => (typeof active === 'function' ? active() : active.value)

  const sync = () => {
    const on = get()
    if (on && !locked) {
      lock()
      locked = true
    } else if (!on && locked) {
      unlock()
      locked = false
    }
  }

  onMounted(sync)
  watch(get, sync, { flush: 'post' })
  onBeforeUnmount(() => {
    if (locked) {
      unlock()
      locked = false
    }
  })
}

/** Esc 关闭 */
export function useEscapeKey(handler: () => void, active: Ref<boolean> | (() => boolean)) {
  const onKeydown = (event: KeyboardEvent) => {
    const on = typeof active === 'function' ? active() : active.value
    if (!on) return
    if (event.key === 'Escape') handler()
  }

  onMounted(() => {
    if (typeof document === 'undefined') return
    document.addEventListener('keydown', onKeydown)
  })
  onBeforeUnmount(() => {
    if (typeof document === 'undefined') return
    document.removeEventListener('keydown', onKeydown)
  })
}

/** 简单的焦点管理：打开时记住来源，关闭时归还 */
export function useFocusReturn(active: Ref<boolean>) {
  const previous = ref<HTMLElement | null>(null)

  watch(active, (on) => {
    if (typeof document === 'undefined') return
    if (on) {
      previous.value = document.activeElement as HTMLElement | null
    } else if (previous.value && document.contains(previous.value)) {
      previous.value.focus?.({ preventScroll: true })
      previous.value = null
    }
  })
}

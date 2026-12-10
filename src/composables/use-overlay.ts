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

/**
 * 焦点陷阱：打开时把焦点移进容器，Tab / Shift+Tab 在容器内循环。
 *
 * 只做「边界循环」而不是「每次 Tab 都强行拉回」：
 * 弹层里常常嵌着 Select / DatePicker，它们的面板是 Teleport 到 body 的，
 * 焦点会短暂落在容器外。如果无条件拉回，那些弹层的键盘操作就全废了。
 *
 * 容器需要能接住焦点，所以调用方要给根节点加 tabindex="-1"。
 */
export function useFocusTrap(active: Ref<boolean>, container: Ref<HTMLElement | null>) {
  const SELECTOR =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

  const focusables = (): HTMLElement[] => {
    const el = container.value
    if (!el) return []
    // 用 getClientRects 判断可见：offsetParent 对 position: fixed 的元素是 null
    return Array.from(el.querySelectorAll<HTMLElement>(SELECTOR)).filter(
      (n) => n.getClientRects().length > 0,
    )
  }

  const focusFirst = () => {
    const el = container.value
    if (!el) return
    const list = focusables()
    ;(list[0] ?? el).focus({ preventScroll: true })
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (!active.value || event.key !== 'Tab') return
    const el = container.value
    if (!el) return
    const list = focusables()
    if (!list.length) return
    const first = list[0]
    const last = list[list.length - 1]
    const act = document.activeElement as HTMLElement | null
    if (!act || !el.contains(act)) return
    if (event.shiftKey && act === first) {
      event.preventDefault()
      last.focus({ preventScroll: true })
    } else if (!event.shiftKey && act === last) {
      event.preventDefault()
      first.focus({ preventScroll: true })
    }
  }

  watch(
    active,
    (on) => {
      if (typeof document === 'undefined' || !on) return
      // 等弹层渲染完再把焦点移进去
      requestAnimationFrame(() => focusFirst())
    },
    { flush: 'post' },
  )

  onMounted(() => {
    if (typeof document === 'undefined') return
    document.addEventListener('keydown', onKeydown)
  })
  onBeforeUnmount(() => {
    if (typeof document === 'undefined') return
    document.removeEventListener('keydown', onKeydown)
  })
}

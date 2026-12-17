import { onBeforeUnmount, ref } from 'vue'
import { getCurrentLocale } from '../components/config-provider/context'

export interface UseClipboardOptions {
  /** 复制成功后多少毫秒复位 copied 标记 */
  timeout?: number
}

/**
 * 复制到剪贴板。
 * 优先用异步 Clipboard API，失败时回退到 execCommand（老浏览器 / 非安全上下文）。
 */
export function useClipboard(options: UseClipboardOptions = {}) {
  const timeout = options.timeout ?? 1600

  const copied = ref(false)
  const error = ref<string | null>(null)
  let timer: ReturnType<typeof setTimeout> | null = null

  const legacyCopy = (text: string): boolean => {
    if (typeof document === 'undefined') return false
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0'
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    ta.remove()
    return ok
  }

  const copy = async (text: string): Promise<boolean> => {
    error.value = null
    let ok = false
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        ok = true
      } else {
        ok = legacyCopy(text)
      }
    } catch {
      ok = legacyCopy(text)
    }

    if (!ok) {
      error.value = getCurrentLocale().copyFailed
      copied.value = false
      return false
    }

    copied.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      copied.value = false
      timer = null
    }, timeout)
    return true
  }

  const reset = () => {
    copied.value = false
    error.value = null
    if (timer) clearTimeout(timer)
    timer = null
  }

  onBeforeUnmount(() => {
    if (timer) clearTimeout(timer)
  })

  return { copy, copied, error, reset }
}

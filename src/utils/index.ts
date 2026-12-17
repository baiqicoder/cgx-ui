import { getCurrentLocale } from '../components/config-provider/context'

/** 拼接 class，自动忽略 falsy 值 */
export type ClassValue = string | false | null | undefined | Record<string, boolean | undefined>

export function cx(...args: ClassValue[]): string {
  let out = ''
  for (const arg of args) {
    if (!arg) continue
    if (typeof arg === 'string') {
      out += (out ? ' ' : '') + arg
    } else {
      for (const key in arg) {
        if (arg[key]) out += (out ? ' ' : '') + key
      }
    }
  }
  return out
}

export const isNil = (v: unknown): v is null | undefined => v === null || v === undefined

export const clamp = (v: number, min: number, max: number) => (v < min ? min : v > max ? max : v)

/** 数字补 px，字符串原样返回 */
export const addUnit = (v: number | string | undefined): string | undefined =>
  isNil(v) ? undefined : typeof v === 'number' ? `${v}px` : v

export const toArray = <T>(v: T | T[] | undefined | null): T[] =>
  isNil(v) ? [] : Array.isArray(v) ? v : [v]

/**
 * 用 requestAnimationFrame 合帧的节流函数。
 * 滚动 / resize 场景下比普通节流更省，一帧最多执行一次。
 */
export function rafThrottle<A extends unknown[]>(fn: (...args: A) => void) {
  let ticking = false
  let lastArgs: A
  const run = () => {
    ticking = false
    fn(...lastArgs)
  }
  return (...args: A) => {
    lastArgs = args
    if (ticking) return
    ticking = true
    requestAnimationFrame(run)
  }
}

/** 取浏览器滚动条宽度（滚动锁定用，避免页面跳动） */
export function getScrollbarWidth(): number {
  if (typeof document === 'undefined') return 0
  const outer = document.createElement('div')
  outer.style.cssText =
    'position:absolute;top:-9999px;width:100px;height:100px;overflow:scroll;visibility:hidden'
  document.body.appendChild(outer)
  const width = outer.offsetWidth - outer.clientWidth
  outer.remove()
  return width
}

/** 深比较够用的浅层值比较（数组 / 基础类型） */
export function isSameValue(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => v === b[i])
  }
  return a === b
}

/** 数字区间 */
export function range(start: number, end: number, step = 1): number[] {
  const out: number[] = []
  for (let i = start; i <= end; i += step) out.push(i)
  return out
}

/** 千分位：不传 locale 时按当前文案包的语言分组（中文 1,234 / 英文 1,234） */
export const formatNumber = (n: number, locale?: string) =>
  n.toLocaleString(locale ?? getCurrentLocale().name)

/** 把一个可能为 ref/getter 的值取出来（不引入 vue 依赖，由调用方保证） */
export const noop = () => {}

import { cx } from '../utils'

const NS = 'cgx'

/**
 * BEM 命名助手。
 * 所有 class 都带 `cgx-` 前缀，避免和宿主项目撞车。
 */
export function useNamespace(block: string) {
  /** 块名；传参时等价于 e(element)，写起来更短 */
  const b = (element?: string) => (element ? `${NS}-${block}__${element}` : `${NS}-${block}`)
  const e = (element: string) => `${NS}-${block}__${element}`
  const m = (modifier?: string | false) => (modifier ? `${NS}-${block}--${modifier}` : '')
  /** 组件状态类：cgx-is-disabled */
  const is = (state: string, value: unknown) => (value ? `${NS}-is-${state}` : '')
  /** 组件级 CSS 变量名 */
  const cssVar = (name: string) => `--${NS}-${block}-${name}`
  /** 组件级 CSS 变量对象 */
  const cssVars = (vars: Record<string, string | number | undefined>) => {
    const out: Record<string, string | number> = {}
    for (const key in vars) {
      const v = vars[key]
      if (v !== undefined && v !== '') out[`--${NS}-${block}-${key}`] = v
    }
    return out
  }
  return { ns: NS, block, b, e, m, is, cssVar, cssVars, join: cx }
}

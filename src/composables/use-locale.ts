import { useGlobalConfig } from '../components/config-provider/context'
import type { CgxLocale } from '../components/config-provider/locales'

/**
 * 文案插值：把 `共 {total} 条` 里的 {total} 换成实际值。
 * 找不到的占位符原样保留，方便一眼看出漏传了什么。
 *
 * 复数：`{count|item|items}` 按 count 选词 —— 数量为 1 用第一种，其余用第二种；
 * 给三种时数量为 0 用第三种（`{count|item|items|no items}`）。中文没有复数，写 `{count}` 即可。
 */
export function formatMessage(
  template: string,
  params: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)(?:\|([^{}]*))?\}/g, (raw, key: string, forms?: string) => {
    if (!(key in params)) return raw
    const value = params[key]
    if (!forms) return String(value)
    const list = forms.split('|')
    const n = Number(value)
    if (n === 1) return list[0] ?? ''
    if (n === 0 && list.length > 2) return list[2]
    return list[1] ?? list[0] ?? ''
  })
}

/**
 * 组件内部读文案包：`const { locale, t } = useLocale()`。
 * locale 是 computed，切语言时所有用到它的地方会一起更新。
 */
export function useLocale() {
  const { locale } = useGlobalConfig()
  const t = (template: string, params?: Record<string, string | number>) =>
    params ? formatMessage(template, params) : template
  return { locale, t }
}

export type { CgxLocale }

import { computed, getCurrentInstance, ref } from 'vue'
import { useLocale } from './use-locale'
import { currentLocale } from '../components/config-provider/context'
import type { CgxLocale } from '../components/config-provider/locales'
import { zhCN } from '../components/config-provider/locales'

export type ThemeName = 'album' | 'dusk' | 'lamp'

export interface ThemeMeta {
  name: ThemeName
  label: string
  description: string
  dark: boolean
}

/** 三套预设主题，都关于「逝去的美好」。名称与描述取中文文案包的 themes，切语言时由 localizeThemes 覆盖 */
export const THEMES: ThemeMeta[] = [
  { name: 'album', label: zhCN.themes.album.label, description: zhCN.themes.album.description, dark: false },
  { name: 'dusk', label: zhCN.themes.dusk.label, description: zhCN.themes.dusk.description, dark: false },
  { name: 'lamp', label: zhCN.themes.lamp.label, description: zhCN.themes.lamp.description, dark: true },
]

const STORAGE_KEY = 'cgx-theme'
const ATTR = 'data-cgx-theme'

const readStored = (): ThemeName => {
  if (typeof localStorage === 'undefined') return 'album'
  const v = localStorage.getItem(STORAGE_KEY)
  return THEMES.some((t) => t.name === v) ? (v as ThemeName) : 'album'
}

const currentTheme = ref<ThemeName>(readStored())

/**
 * 应用主题。
 * - 不传 target：写到 <html>，全局生效，并持久化到 localStorage
 * - 传 target：写到该元素，做局部主题（嵌套作用域）
 */
export function setTheme(name: ThemeName, target?: HTMLElement | null) {
  const el = target ?? (typeof document === 'undefined' ? null : document.documentElement)
  if (!el) return
  el.setAttribute(ATTR, name)
  if (!target) {
    currentTheme.value = name
    try {
      localStorage.setItem(STORAGE_KEY, name)
    } catch {
      /* 隐私模式忽略 */
    }
  }
}

/**
 * 把主题元信息翻成指定文案包里的名字。
 * 抽成纯函数的原因：provider 渲染在自己模板里的组件（文档站就是）inject 拿不到自己
 * provide 的 locale，只能把 localePack 直接传进来算。文案包缺键时回落到 THEMES 里的中文。
 */
export function localizeThemes(locale: CgxLocale, list: ThemeMeta[] = THEMES): ThemeMeta[] {
  return list.map((t) => {
    const l = locale.themes?.[t.name]
    return l ? { ...t, label: l.label, description: l.description } : t
  })
}

/** 在应用启动时调用一次：把已保存的主题刷到 <html> 上 */
export function initTheme(name: ThemeName = currentTheme.value) {
  setTheme(name)
}

export function useTheme() {
  // 允许在 setup 外调用（比如普通模块里取主题名）：拿不到 inject 就退回全局快照
  const locale = getCurrentInstance() ? useLocale().locale : computed(() => currentLocale.value)
  const theme = computed(() => currentTheme.value)
  /** 主题名 / 描述跟着当前语言走，文案包缺键时回落到 THEMES 里的中文 */
  const themes = computed<ThemeMeta[]>(() => localizeThemes(locale.value))
  const meta = computed(() => themes.value.find((t) => t.name === currentTheme.value) ?? themes.value[0])
  const isDark = computed(() => meta.value.dark)

  const toggleDark = () => setTheme(isDark.value ? 'album' : 'lamp')

  const cycle = () => {
    const idx = THEMES.findIndex((t) => t.name === currentTheme.value)
    setTheme(THEMES[(idx + 1) % THEMES.length].name)
  }

  return { theme, meta, isDark, themes, setTheme, toggleDark, cycle }
}

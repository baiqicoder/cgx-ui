import { computed, ref } from 'vue'

export type ThemeName = 'album' | 'dusk' | 'lamp'

export interface ThemeMeta {
  name: ThemeName
  label: string
  description: string
  dark: boolean
}

/** 三套预设主题，都关于「逝去的美好」 */
export const THEMES: ThemeMeta[] = [
  { name: 'album', label: '旧相册', description: '泛黄的纸、褪色的朱砂', dark: false },
  { name: 'dusk', label: '暮色', description: '雨后黄昏、灰蓝与旧紫', dark: false },
  { name: 'lamp', label: '夜灯', description: '深夜台灯下的暖黄与旧木', dark: true },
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

/** 在应用启动时调用一次：把已保存的主题刷到 <html> 上 */
export function initTheme(name: ThemeName = currentTheme.value) {
  setTheme(name)
}

export function useTheme() {
  const theme = computed(() => currentTheme.value)
  const meta = computed(() => THEMES.find((t) => t.name === currentTheme.value) ?? THEMES[0])
  const isDark = computed(() => meta.value.dark)

  const toggleDark = () => setTheme(isDark.value ? 'album' : 'lamp')

  const cycle = () => {
    const idx = THEMES.findIndex((t) => t.name === currentTheme.value)
    setTheme(THEMES[(idx + 1) % THEMES.length].name)
  }

  return { theme, meta, isDark, themes: THEMES, setTheme, toggleDark, cycle }
}

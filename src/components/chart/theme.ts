/* 取色：canvas 拿不到 CSS 变量，得读出来再用
 *
 * 好处是图表自动跟随三套主题（album / dusk / lamp）切换，
 * 只要主题变量变了重绘一次就行。
 */

export interface ChartTheme {
  /** 系列色板 */
  colors: string[]
  /** 主文字 */
  text: string
  /** 次级文字（轴标签） */
  text2: string
  /** 弱文字（辅助说明） */
  text3: string
  /** 网格线 */
  grid: string
  /** 轴线 */
  axis: string
  /** 画布底色（一般透明，饼图标签描边用） */
  surface: string
  fontFamily: string
}

/** 主题变量读不到时的兜底：偏暖的旧相册色 */
export const FALLBACK_COLORS = [
  '#8c4a3f',
  '#55705a',
  '#b1842f',
  '#6b8299',
  '#c9a227',
  '#a05a4d',
  '#7a6a8c',
  '#4f7a6d',
]

const FALLBACK: ChartTheme = {
  colors: FALLBACK_COLORS,
  text: '#3a332c',
  text2: '#6d6355',
  text3: '#9c9184',
  grid: '#e2d7c3',
  axis: '#cbbda2',
  surface: '#fffdf6',
  fontFamily:
    "'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', 'SimSun', Georgia, serif",
}

/**
 * 读当前主题色。
 * 支持用 `--cgx-chart-color-1` ~ `--cgx-chart-color-8` 覆盖色板。
 */
export function readTheme(el?: HTMLElement | null): ChartTheme {
  if (typeof window === 'undefined' || typeof getComputedStyle !== 'function') return FALLBACK
  const target = el ?? document.documentElement
  const cs = getComputedStyle(target)
  const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback

  const colors: string[] = []
  for (let i = 1; i <= 8; i++) {
    const c = cs.getPropertyValue(`--cgx-chart-color-${i}`).trim()
    if (c) colors.push(c)
  }
  if (!colors.length) colors.push(...FALLBACK_COLORS)

  return {
    colors,
    text: v('--cgx-color-text', FALLBACK.text),
    text2: v('--cgx-color-text-2', FALLBACK.text2),
    text3: v('--cgx-color-text-3', FALLBACK.text3),
    grid: v('--cgx-color-border', FALLBACK.grid),
    axis: v('--cgx-color-border-strong', FALLBACK.axis),
    surface: v('--cgx-color-surface', FALLBACK.surface),
    fontFamily: v('--cgx-font-display', FALLBACK.fontFamily),
  }
}

/** 把 #rrggbb / rgb() 转成带透明度的 rgba，画面积填充和阴影用 */
export function withAlpha(color: string, alpha: number): string {
  const a = Math.min(Math.max(alpha, 0), 1)
  const hex = color.trim()
  if (hex.startsWith('#')) {
    const full =
      hex.length === 4
        ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
        : hex.slice(0, 7)
    const n = parseInt(full.slice(1), 16)
    if (Number.isNaN(n)) return color
    const r = (n >> 16) & 255
    const g = (n >> 8) & 255
    const b = n & 255
    return `rgba(${r}, ${g}, ${b}, ${a})`
  }
  const m = /rgba?\(([^)]+)\)/.exec(hex)
  if (m) {
    const [r, g, b] = m[1].split(',').map((s) => parseFloat(s))
    return `rgba(${r}, ${g}, ${b}, ${a})`
  }
  return color
}

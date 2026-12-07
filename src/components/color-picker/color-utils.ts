/** 颜色转换工具（HSV / RGB / HEX），不引第三方库 */

export interface Rgb {
  r: number
  g: number
  b: number
}

export interface Hsv {
  h: number
  s: number
  v: number
}

export const clamp255 = (n: number) => Math.min(255, Math.max(0, Math.round(n)))

export function hexToRgb(hex: string): Rgb | null {
  let h = hex.trim().replace(/^#/, '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  if (h.length === 8) h = h.slice(0, 6)
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  }
}

export const rgbToHex = ({ r, g, b }: Rgb): string =>
  `#${[r, g, b].map((v) => clamp255(v).toString(16).padStart(2, '0')).join('')}`

/** 0-1 的透明度 → 两位十六进制 */
export const alphaToHex = (alpha: number): string =>
  clamp255(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, '0')

/** 取 #rrggbbaa 里的透明度（0-1），没有 alpha 段时返回 1 */
export function hexToAlpha(hex: string): number {
  const h = hex.trim().replace(/^#/, '')
  if (h.length !== 8) return 1
  const a = parseInt(h.slice(6, 8), 16)
  return Number.isNaN(a) ? 1 : Math.round((a / 255) * 100) / 100
}

/** 给 #rrggbb 拼上透明度，得到 #rrggbbaa */
export const withAlpha = (hex: string, alpha: number): string =>
  `${hex.trim().slice(0, 7).toLowerCase()}${alphaToHex(alpha)}`

export function rgbToHsv({ r, g, b }: Rgb): Hsv {
  const rr = r / 255
  const gg = g / 255
  const bb = b / 255
  const max = Math.max(rr, gg, bb)
  const min = Math.min(rr, gg, bb)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === rr) h = ((gg - bb) / d) % 6
    else if (max === gg) h = (bb - rr) / d + 2
    else h = (rr - gg) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s: max === 0 ? 0 : d / max, v: max }
}

export function hsvToRgb({ h, s, v }: Hsv): Rgb {
  const c = v * s
  const hh = (((h % 360) + 360) % 360) / 60
  const x = c * (1 - Math.abs((hh % 2) - 1))
  let r = 0
  let g = 0
  let b = 0
  if (hh >= 0 && hh < 1) [r, g, b] = [c, x, 0]
  else if (hh < 2) [r, g, b] = [x, c, 0]
  else if (hh < 3) [r, g, b] = [0, c, x]
  else if (hh < 4) [r, g, b] = [0, x, c]
  else if (hh < 5) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]
  const m = v - c
  return {
    r: clamp255((r + m) * 255),
    g: clamp255((g + m) * 255),
    b: clamp255((b + m) * 255),
  }
}

export const hsvToHex = (hsv: Hsv) => rgbToHex(hsvToRgb(hsv))

export const hexToHsv = (hex: string): Hsv | null => {
  const rgb = hexToRgb(hex)
  return rgb ? rgbToHsv(rgb) : null
}

/** 判断深浅，决定覆盖在上面的文字用黑还是白 */
export const isLightColor = (hex: string): boolean => {
  const rgb = hexToRgb(hex)
  if (!rgb) return true
  const { r, g, b } = rgb
  return (r * 299 + g * 587 + b * 114) / 1000 > 150
}

/** 生成一组和谐色（同色相的明暗阶），用于预设 */
export function toneScale(hex: string, steps = 5): string[] {
  const hsv = hexToHsv(hex)
  if (!hsv) return [hex]
  return Array.from({ length: steps }, (_, i) => {
    const ratio = i / (steps - 1)
    return hsvToHex({ h: hsv.h, s: hsv.s * (1 - ratio * 0.55), v: Math.min(1, hsv.v + ratio * 0.42) })
  })
}

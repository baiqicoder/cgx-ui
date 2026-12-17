/* 刻度与数值格式化 —— 只做「把任意区间切成好看的刻度」这一件事 */

import { chartLabels } from './labels'

export interface Ticks {
  /** 刻度下界（已对齐到 step 整数倍） */
  min: number
  /** 刻度上界 */
  max: number
  /** 步长 */
  step: number
  /** 刻度值列表，含首尾 */
  values: number[]
}

/**
 * 取 1 / 2 / 5 × 10^n 里最接近的一档作为步长，把区间扩成整齐的刻度。
 * 例：niceTicks(0, 97, 5) → step 20，刻度 0, 20, 40, 60, 80, 100
 */
export function niceTicks(rawMin: number, rawMax: number, splitNumber = 5): Ticks {
  let min = Number.isFinite(rawMin) ? rawMin : 0
  let max = Number.isFinite(rawMax) ? rawMax : 1

  if (min > max) [min, max] = [max, min]
  // 全等（含全 0）时给一个可用区间，否则算出来的步长是 0
  if (max - min < 1e-12) {
    if (Math.abs(max) < 1e-12) {
      min = 0
      max = 1
    } else {
      min = Math.min(0, min)
      max = max + Math.abs(max) * 0.5
    }
  }

  const split = Math.max(1, Math.floor(splitNumber) || 5)
  const rough = (max - min) / split
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)))
  const norm = rough / magnitude
  const niceStep = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * magnitude

  const start = Math.floor(min / niceStep + 1e-9) * niceStep
  const end = Math.ceil(max / niceStep - 1e-9) * niceStep

  const values: number[] = []
  // 用乘法而不是累加，避免浮点误差把最后一个刻度算丢
  const count = Math.round((end - start) / niceStep)
  for (let i = 0; i <= count; i++) values.push(round(start + i * niceStep))

  return { min: round(start), max: round(end), step: niceStep, values }
}

/** 消掉浮点尾差（0.30000000000000004 → 0.3） */
export function round(v: number, digits = 10): number {
  const p = Math.pow(10, digits)
  return Math.round(v * p) / p
}

/** 大数缩写：12000 → 1.2万，1500000 → 150万 */
export function formatCompact(value: number): string {
  const abs = Math.abs(value)
  const units = chartLabels().units
  if (abs >= 1e8) return `${trimZero(value / 1e8)}${units[2] ?? ''}`
  if (abs >= 1e4) return `${trimZero(value / 1e4)}${units[1] ?? ''}`
  if (abs >= 1e3) return `${trimZero(value / 1e3)}k`
  return String(round(value, 4))
}

function trimZero(v: number): string {
  return String(round(v, 2))
}

/** 默认轴标签：整数直接显示，小数保留必要位数 */
export function formatAxisValue(value: number, step: number): string {
  if (Math.abs(value) >= 1e4) return formatCompact(value)
  // 按步长决定小数位：步长 0.5 就显示一位，步长 1 显示整数
  const decimals = step >= 1 ? 0 : Math.min(4, Math.ceil(-Math.log10(step)))
  return value.toFixed(decimals)
}

/** 千分位 */
export function formatThousands(value: number): string {
  const [int, dec] = String(round(value, 4)).split('.')
  const sign = int.startsWith('-') ? '-' : ''
  const body = (sign ? int.slice(1) : int).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return sign + body + (dec ? `.${dec}` : '')
}

/** 线性映射：把 value 从 [min, max] 映到 [a, b] */
export function mapRange(value: number, min: number, max: number, a: number, b: number): number {
  if (max - min < 1e-12) return (a + b) / 2
  return a + ((value - min) / (max - min)) * (b - a)
}

/** 缓动：先快后慢，入场动画用 */
export function easeOutCubic(t: number): number {
  const p = Math.min(Math.max(t, 0), 1)
  return 1 - Math.pow(1 - p, 3)
}

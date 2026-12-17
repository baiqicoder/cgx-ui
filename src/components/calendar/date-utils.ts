/** 日期工具（不引 dayjs，保持零依赖） */
import { zhCN } from '../config-provider/locales'

/**
 * 星期的单字缩写（日 / 一 / 二 …）。
 * 中文取文案包里的那份（Calendar 直接用 locale.weekdays），这里只是兼容旧调用方。
 */
export const WEEK_LABELS = [...zhCN.weekdays]

export const pad2 = (n: number) => String(n).padStart(2, '0')

export const toDate = (v?: Date | string | number | null): Date | null => {
  if (v === null || v === undefined || v === '') return null
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : new Date(v.getTime())
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d
}

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

export const isSameDay = (a?: Date | null, b?: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

export const isSameMonth = (a?: Date | null, b?: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()

export const addMonths = (d: Date, n: number) => {
  const next = new Date(d.getFullYear(), d.getMonth() + n, 1)
  // 处理 31 号溢出
  const day = Math.min(d.getDate(), daysInMonth(next.getFullYear(), next.getMonth()))
  next.setDate(day)
  return next
}

export const addDays = (d: Date, n: number) => {
  const next = new Date(d.getTime())
  next.setDate(next.getDate() + n)
  return next
}

export const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate()

/**
 * 生成月历格子（6×7 = 42 格），首格对齐到 firstDayOfWeek。
 * 固定 42 格的好处：面板高度恒定，切换月份不会抖动。
 */
export function buildMonthGrid(year: number, month: number, firstDayOfWeek = 0): Date[] {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() - firstDayOfWeek + 7) % 7
  const start = addDays(first, -offset)
  return Array.from({ length: 42 }, (_, i) => addDays(start, i))
}

export const formatDate = (d: Date | null | undefined, fmt = 'YYYY-MM-DD'): string => {
  if (!d) return ''
  return fmt
    .replace('YYYY', String(d.getFullYear()))
    .replace('MM', pad2(d.getMonth() + 1))
    .replace('DD', pad2(d.getDate()))
    .replace('HH', pad2(d.getHours()))
    .replace('mm', pad2(d.getMinutes()))
    .replace('ss', pad2(d.getSeconds()))
}

export const parseDate = (text: string, fmt = 'YYYY-MM-DD'): Date | null => {
  if (!text) return null
  const yIdx = fmt.indexOf('YYYY')
  const mIdx = fmt.indexOf('MM')
  const dIdx = fmt.indexOf('DD')
  if (yIdx < 0 || mIdx < 0 || dIdx < 0) return toDate(text)
  const y = Number(text.slice(yIdx, yIdx + 4))
  const m = Number(text.slice(mIdx, mIdx + 2))
  const d = Number(text.slice(dIdx, dIdx + 2))
  if (!y || !m || !d) return null
  const out = new Date(y, m - 1, d)
  return Number.isNaN(out.getTime()) ? null : out
}

/** 周偏移后的标签，例如周一开头 */
export const rotatedWeekLabels = (firstDayOfWeek = 0) =>
  Array.from({ length: 7 }, (_, i) => WEEK_LABELS[(i + firstDayOfWeek) % 7])

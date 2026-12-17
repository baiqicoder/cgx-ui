/* canvas 渲染核心
 *
 * 纯函数：吃 option + 画布尺寸，画一遍，顺手把「画在哪了」的几何信息吐出来，
 * tooltip 命中检测和图例点击都靠这份几何，不用二次遍历数据。
 */

import { chartLabels, seriesName } from './labels'

import type {
  ChartAxis,
  ChartBarSeries,
  ChartDataItem,
  ChartFunnelSeries,
  ChartGaugeSeries,
  ChartHit,
  ChartLineSeries,
  ChartOption,
  ChartPieSeries,
  ChartPoint,
  ChartRadarSeries,
  ChartScatterSeries,
  ChartSeries,
  ChartSeriesType,
} from './types'
import { formatAxisValue, mapRange, niceTicks } from './scale'
import { withAlpha, type ChartTheme } from './theme'

/* ---------------- 常量 ---------------- */

const SANS = "system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif"
const AXIS_FONT = 11
const TITLE_FONT = 14
const LEGEND_FONT = 12
const LEGEND_HEIGHT = 24
const TITLE_HEIGHT = 24
const SUBTITLE_HEIGHT = 15
const LABEL_GAP = 8
/** tooltip 命中半径（px） */
const HIT_RADIUS = 26
const EMPTY_BAR_MIN = 1

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface RenderOptions {
  width: number
  height: number
  /** 入场动画进度 0~1 */
  progress: number
  theme: ChartTheme
  /** 被图例关掉的系列下标 */
  hidden: Set<number>
  /** 被图例关掉的饼图数据项下标 */
  hiddenItems: Set<number>
}

export interface LegendItemBox {
  x: number
  y: number
  w: number
  h: number
  /** 系列下标 */
  index: number
}

export interface SliceBox {
  start: number
  end: number
  inner: number
  outer: number
  index: number
}

export interface RenderResult {
  /** 直角坐标系的绘图区；饼图为 null */
  plot: Rect | null
  /** 每个类目中心 x（tooltip 按列命中用） */
  centers: number[]
  categories: string[]
  /** 每个数据点的画布坐标 */
  pointPositions: { x: number; y: number; seriesIndex: number; dataIndex: number }[]
  /** 饼图扇区 */
  slices: SliceBox[] | null
  pieCenter: { x: number; y: number } | null
  /** 漏斗图每一层的矩形 */
  funnelRects: FunnelBox[] | null
  /** 仪表盘读数区域 */
  gauge: GaugeBox | null
  /** 雷达图几何 */
  radar: RadarBox | null
  /** 图例项命中区 */
  legendItems: LegendItemBox[]
  /** 图例点击影响的是「系列」还是「饼图数据项」 */
  legendKind: 'series' | 'item'
  /** 各系列实际用的颜色 */
  seriesColors: string[]
}

/** 漏斗图一层 */
export interface FunnelBox {
  x: number
  y: number
  w: number
  h: number
  index: number
  name: string
  value: number
}

/** 仪表盘命中信息 */
export interface GaugeBox {
  cx: number
  cy: number
  r: number
  value: number
  name: string
  min: number
  max: number
}

/** 雷达图命中信息 */
export interface RadarBox {
  cx: number
  cy: number
  r: number
  /** 每个维度的名字与角度 */
  axes: { name: string; angle: number }[]
  /** 各系列的多边形顶点 */
  polygons: { seriesIndex: number; name: string; points: { x: number; y: number; value: number }[] }[]
}

/* ---------------- 数据归一化 ---------------- */

/** 把 ECharts 的几种数据写法统一成 ChartPoint */
export function toPoints(data: ChartDataItem[] | undefined, categories: string[]): ChartPoint[] {
  return (data ?? []).map((item, i) => {
    const fallback = categories[i] ?? String(i)
    if (item === null || item === undefined) return { value: null, name: fallback }
    if (typeof item === 'number') return { value: Number.isFinite(item) ? item : null, name: fallback }
    if (Array.isArray(item)) {
      const [x, y] = item
      return {
        value: typeof y === 'number' && Number.isFinite(y) ? y : null,
        name: String(x),
        xValue: typeof x === 'number' ? x : undefined,
      }
    }
    const obj = item as { value: unknown; name?: string; itemStyle?: ChartPoint['style'] }
    let value: number | null = null
    let xValue: number | undefined
    if (typeof obj.value === 'number') value = Number.isFinite(obj.value) ? obj.value : null
    else if (Array.isArray(obj.value)) {
      const [x, y] = obj.value as [number | string, number | null]
      if (typeof y === 'number' && Number.isFinite(y)) value = y
      if (typeof x === 'number') xValue = x
    }
    return { value, name: obj.name ?? fallback, xValue, style: obj.itemStyle }
  })
}

const firstAxis = (axis?: ChartAxis | ChartAxis[]): ChartAxis | undefined =>
  Array.isArray(axis) ? axis[0] : axis

/** 类目列表：优先取 xAxis.data，其次从数据里的 name 推 */
function resolveCategories(option: ChartOption, series: ChartSeries[]): string[] {
  const xAxis = firstAxis(option.xAxis)
  if (xAxis?.data?.length) return xAxis.data.map(String)
  const first = series.find((s) => s.type !== 'pie')
  if (!first) return []
  return toPoints((first as ChartLineSeries).data, []).map((p) => p.name)
}

/* ---------------- 绘制小工具 ---------------- */

interface TextStyle {
  color?: string
  size?: number
  align?: CanvasTextAlign
  baseline?: CanvasTextBaseline
  weight?: string
  family?: string
}

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  style: TextStyle = {},
) {
  const {
    color = '#000',
    size = AXIS_FONT,
    align = 'left',
    baseline = 'middle',
    weight = '400',
    family = SANS,
  } = style
  ctx.save()
  ctx.font = `${weight} ${size}px ${family}`
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = baseline
  ctx.fillText(text, x, y)
  ctx.restore()
}

function measure(ctx: CanvasRenderingContext2D, text: string, size = AXIS_FONT, weight = '400') {
  ctx.save()
  ctx.font = `${weight} ${size}px ${SANS}`
  const w = ctx.measureText(text).width
  ctx.restore()
  return w
}

/** 1px 线落在半像素上才清晰 */
const crisp = (v: number) => Math.round(v) + 0.5

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))
  ctx.beginPath()
  if (radius <= 0) {
    ctx.rect(x, y, w, h)
    return
  }
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.arcTo(x + w, y, x + w, y + radius, radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius)
  ctx.lineTo(x + radius, y + h)
  ctx.arcTo(x, y + h, x, y + h - radius, radius)
  ctx.lineTo(x, y + radius)
  ctx.arcTo(x, y, x + radius, y, radius)
  ctx.closePath()
}

/** 解析 '60%' / 60 / '50%' 这类尺寸 */
function resolveSize(input: string | number | undefined, base: number, fallback: number): number {
  if (input === undefined || input === null) return fallback
  if (typeof input === 'number') return input
  const s = String(input).trim()
  if (s.endsWith('%')) {
    const p = parseFloat(s)
    return Number.isFinite(p) ? (base * p) / 100 : fallback
  }
  const n = parseFloat(s)
  return Number.isFinite(n) ? n : fallback
}

/* ---------------- 主入口 ---------------- */

export function renderChart(
  ctx: CanvasRenderingContext2D,
  option: ChartOption,
  opts: RenderOptions,
): RenderResult | null {
  const { width, height, progress, theme } = opts
  ctx.clearRect(0, 0, width, height)

  const allSeries = (option.series ?? []) as ChartSeries[]
  const visible = allSeries
    .map((s, i) => ({ s, i }))
    .filter(({ i }) => !opts.hidden.has(i))
  if (!visible.length) return null

  const seriesColors = allSeries.map((_, i) => colorOf(option, theme, i))

  const legend = option.legend
  // 饼图 / 漏斗图的图例项是数据项，单系列也要显示；其余要多个系列才有意义
  const dataItemType = visible[0]?.s.type
  const itemLegend = dataItemType === 'pie' || dataItemType === 'funnel'
  const itemCount =
    itemLegend && visible.length === 1
      ? (((visible[0].s as ChartPieSeries | ChartFunnelSeries).data as unknown[])?.length ?? 0)
      : 0
  const showLegend =
    legend?.show !== false && (itemLegend ? itemCount > 0 : allSeries.length > 1)

  // 全部同一种「非直角坐标」类型时走各自分支；混着就按直角坐标处理
  const onlyType = (t: ChartSeriesType) => visible.every(({ s }) => s.type === t)

  if (onlyType('pie')) {
    return renderPie(ctx, option, opts, visible.map((v) => v.s), seriesColors, showLegend)
  }
  if (onlyType('radar')) {
    return renderRadar(ctx, option, opts, visible, seriesColors, showLegend)
  }
  if (onlyType('gauge')) {
    return renderGauge(
      ctx,
      option,
      opts,
      visible[0].s as ChartGaugeSeries,
      seriesColors[visible[0].i],
    )
  }
  if (onlyType('funnel')) {
    return renderFunnel(
      ctx,
      option,
      opts,
      visible[0].s as ChartFunnelSeries,
      seriesColors,
      showLegend,
    )
  }

  const cartesian = visible.filter(
    ({ s }) => s.type === 'line' || s.type === 'bar' || s.type === 'scatter',
  )
  if (!cartesian.length) return null

  return renderCartesian(
    ctx,
    option,
    opts,
    cartesian.map(({ s, i }) => ({ s, i })),
    seriesColors,
    showLegend,
  )
}

function colorOf(option: ChartOption, theme: ChartTheme, index: number): string {
  const custom = option.color
  if (custom?.length) return custom[index % custom.length]
  return theme.colors[index % theme.colors.length]
}

/* ---------------- 标题 / 图例 ---------------- */

interface HeaderLayout {
  top: number
  legendItems: LegendItemBox[]
  legendAtBottom: boolean
  bottomReserved: number
}

function drawTitle(
  ctx: CanvasRenderingContext2D,
  option: ChartOption,
  theme: ChartTheme,
  width: number,
  top: number,
): number {
  const title = option.title
  if (!title || title.show === false || (!title.text && !title.subtext)) return top
  let y = top + 2
  const align: CanvasTextAlign =
    title.left === 'center' ? 'center' : title.left === 'right' ? 'right' : 'left'
  const x = title.left === 'center' ? width / 2 : title.left === 'right' ? width - 4 : 4

  if (title.text) {
    drawText(ctx, title.text, x, y + TITLE_FONT / 2, {
      color: title.color ?? theme.text,
      size: title.fontSize ?? TITLE_FONT,
      weight: '600',
      align,
    })
    y += TITLE_HEIGHT
  }
  if (title.subtext) {
    drawText(ctx, title.subtext, x, y + 7, {
      color: theme.text3,
      size: 11,
      align,
    })
    y += SUBTITLE_HEIGHT
  }
  return y
}

function drawLegend(
  ctx: CanvasRenderingContext2D,
  option: ChartOption,
  theme: ChartTheme,
  allSeries: ChartSeries[],
  itemColors: string[],
  hidden: Set<number>,
  width: number,
  y: number,
): LegendItemBox[] {
  const legend = option.legend
  const items: LegendItemBox[] = []
  if (!legend || legend.show === false) return items

  const names = legend.data?.length
    ? legend.data
    : allSeries.map((s, i) => s.name || seriesName(i))
  const icon = legend.icon ?? 'circle'
  const iconSize = 8
  const gapX = 16
  const itemH = LEGEND_HEIGHT

  // 居中排一行，放不下就截断（够用，不做换行）
  const widths = names.map((n) => iconSize + 6 + measure(ctx, n, LEGEND_FONT))
  const total = widths.reduce((a, b) => a + b, 0) + gapX * Math.max(0, names.length - 1)
  let x = Math.max(4, (width - total) / 2)

  names.forEach((name, i) => {
    const w = widths[i]
    if (x + w > width - 4) return
    const off = hidden.has(i)
    const color = off
      ? theme.text3
      : itemColors[i] ?? theme.colors[i % theme.colors.length]
    const cy = y + itemH / 2

    ctx.save()
    ctx.fillStyle = color
    ctx.globalAlpha = off ? 0.5 : 1
    if (icon === 'circle') {
      ctx.beginPath()
      ctx.arc(x + iconSize / 2, cy, iconSize / 2, 0, Math.PI * 2)
      ctx.fill()
    } else {
      roundRectPath(
        ctx,
        x,
        cy - iconSize / 2,
        iconSize,
        iconSize,
        icon === 'roundRect' ? 3 : 0,
      )
      ctx.fill()
    }
    ctx.restore()

    drawText(ctx, name, x + iconSize + 6, cy + 0.5, {
      color: off ? theme.text3 : theme.text2,
      size: LEGEND_FONT,
    })
    items.push({ x: x - 4, y, w: w + 8, h: itemH, index: i })
    x += w + gapX
  })

  return items
}

/* ---------------- 直角坐标系 ---------------- */

interface VisibleSeries {
  s: ChartSeries
  i: number
}

function renderCartesian(
  ctx: CanvasRenderingContext2D,
  option: ChartOption,
  opts: RenderOptions,
  visible: VisibleSeries[],
  seriesColors: string[],
  showLegend: boolean,
): RenderResult | null {
  const { width, height, progress, theme } = opts
  const allSeries = (option.series ?? []) as ChartSeries[]
  const categories = resolveCategories(option, allSeries)

  const xAxisOpt = firstAxis(option.xAxis) ?? {}
  const yAxisOpt = firstAxis(option.yAxis) ?? {}
  const hasPairData = visible.some(({ s }) => {
    if (s.type !== 'scatter' && s.type !== 'line') return false
    const d = (s as ChartLineSeries).data ?? []
    return d.some((item) => Array.isArray(item))
  })
  const xIsValue = xAxisOpt.type === 'value' || (xAxisOpt.type !== 'category' && hasPairData)

  // 数值 x 轴：把各系列里出现过的 x 收集起来当「类目」
  const valueXList = xIsValue
    ? Array.from(
        new Set(
          visible.flatMap(({ s }) =>
            toPoints((s as ChartLineSeries).data, []).map((p) => p.xValue ?? 0),
          ),
        ),
      ).sort((a, b) => a - b)
    : []
  const axisCategories = xIsValue ? valueXList.map((v) => formatAxisValue(v, 1)) : categories

  const pointMap = new Map<number, ChartPoint[]>()
  visible.forEach(({ s, i }) => {
    pointMap.set(i, toPoints((s as ChartLineSeries).data, axisCategories))
  })

  /* ---- 纵向取值范围 ---- */
  const stackedBaseline = new Map<string, number>()
  let dataMin = 0
  let dataMax = 0
  visible.forEach(({ s, i }) => {
    if (s.type === 'pie') return
    const stack = (s as ChartLineSeries).stack
    const points = pointMap.get(i) ?? []
    if (stack) {
      // 堆叠：逐点累加，取累计后的极值
      const acc = stackedBaseline.get(stack) ?? 0
      let localMax = acc
      for (const p of points) {
        if (p.value === null) continue
        localMax = Math.max(localMax, acc + p.value)
      }
      stackedBaseline.set(stack, localMax)
      dataMax = Math.max(dataMax, localMax)
    } else {
      for (const p of points) {
        if (p.value === null) continue
        dataMin = Math.min(dataMin, p.value)
        dataMax = Math.max(dataMax, p.value)
      }
    }
  })
  if (dataMax === 0 && dataMin === 0) dataMax = 1

  const yMin = yAxisOpt.min === 'dataMin' ? dataMin : typeof yAxisOpt.min === 'number' ? yAxisOpt.min : Math.min(0, dataMin)
  const yMax = yAxisOpt.max === 'dataMax' ? dataMax : typeof yAxisOpt.max === 'number' ? yAxisOpt.max : dataMax
  const ticks = niceTicks(yMin, yMax, yAxisOpt.splitNumber ?? 5)

  /* ---- 布局 ---- */
  const yLabelTexts = ticks.values.map((v) => formatAxisValue(v, ticks.step))
  const yLabelW = Math.max(...yLabelTexts.map((t) => measure(ctx, t, AXIS_FONT)), 0)

  let top = 4
  top = drawTitle(ctx, option, theme, width, top)

  let legendAtBottom = option.legend?.position === 'bottom'
  const legendItems: LegendItemBox[] = []
  let bottomReserved = 4
  if (showLegend) {
    if (legendAtBottom) bottomReserved += LEGEND_HEIGHT
    else top += LEGEND_HEIGHT
  }

  const grid = option.grid ?? {}
  const xLabelH = xAxisOpt.axisLabel?.show === false ? 0 : 18
  const plot: Rect = {
    x: grid.left ?? 4 + yLabelW + LABEL_GAP,
    y: grid.top ?? top,
    w: 0,
    h: 0,
  }
  plot.w = Math.max(10, width - plot.x - (grid.right ?? 12))
  plot.h = Math.max(10, height - plot.y - (grid.bottom ?? 4 + xLabelH) - (bottomReserved - 4))

  // 图例在底部时，绘图区已经让出位置，这里才画
  if (showLegend) {
    const legendY = legendAtBottom ? height - LEGEND_HEIGHT - 2 : plot.y - LEGEND_HEIGHT
    const items = drawLegend(
      ctx,
      option,
      theme,
      allSeries,
      seriesColors,
      opts.hidden,
      width,
      Math.max(0, legendY),
    )
    legendItems.push(...items)
  }

  /* ---- 网格线 ---- */
  const ySplit = yAxisOpt.splitLine
  if (ySplit?.show !== false) {
    ctx.save()
    ctx.strokeStyle = ySplit?.color ?? theme.grid
    ctx.lineWidth = 1
    if (ySplit?.dashed !== false) ctx.setLineDash([3, 3])
    for (const v of ticks.values) {
      const yy = crisp(mapRange(v, ticks.min, ticks.max, plot.y + plot.h, plot.y))
      ctx.beginPath()
      ctx.moveTo(plot.x, yy)
      ctx.lineTo(plot.x + plot.w, yy)
      ctx.stroke()
    }
    ctx.restore()
  }

  /* ---- 轴标签 ---- */
  if (yAxisOpt.axisLabel?.show !== false) {
    ticks.values.forEach((v, idx) => {
      const yy = mapRange(v, ticks.min, ticks.max, plot.y + plot.h, plot.y)
      drawText(ctx, yLabelTexts[idx], plot.x - LABEL_GAP, yy + 0.5, {
        color: yAxisOpt.axisLabel?.color ?? theme.text3,
        size: yAxisOpt.axisLabel?.fontSize ?? AXIS_FONT,
        align: 'right',
      })
    })
  }

  const xLabelOpt = xAxisOpt.axisLabel
  const centers: number[] = []
  const bandW = axisCategories.length ? plot.w / axisCategories.length : plot.w
  axisCategories.forEach((name, i) => {
    centers.push(plot.x + bandW * (i + 0.5))
  })

  if (xLabelOpt?.show !== false && axisCategories.length) {
    // 放不下就隔几个显示一个
    const maxLabelW = Math.max(...axisCategories.map((c) => measure(ctx, c, AXIS_FONT)), 1)
    const stride = Math.max(1, Math.ceil((maxLabelW + 10) / bandW))
    const rotate = ((xLabelOpt?.rotate ?? 0) * Math.PI) / 180
    axisCategories.forEach((name, i) => {
      if (i % stride !== 0) return
      const cx = centers[i]
      const text =
        typeof xLabelOpt?.formatter === 'function'
          ? String(xLabelOpt.formatter(name, i))
          : name
      if (rotate) {
        ctx.save()
        ctx.translate(cx, plot.y + plot.h + 10)
        ctx.rotate(rotate)
        drawText(ctx, text, 0, 0, {
          color: xLabelOpt?.color ?? theme.text3,
          size: xLabelOpt?.fontSize ?? AXIS_FONT,
          align: 'right',
        })
        ctx.restore()
      } else {
        drawText(ctx, text, cx, plot.y + plot.h + 10, {
          color: xLabelOpt?.color ?? theme.text3,
          size: xLabelOpt?.fontSize ?? AXIS_FONT,
          align: 'center',
        })
      }
    })
  }

  /* ---- 轴线 ---- */
  ctx.save()
  ctx.strokeStyle = xAxisOpt.axisLine?.color ?? theme.axis
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(plot.x, crisp(plot.y + plot.h))
  ctx.lineTo(plot.x + plot.w, crisp(plot.y + plot.h))
  ctx.stroke()
  ctx.restore()

  /* ---- 系列：柱 → 线 → 散点 ---- */
  const pointPositions: RenderResult['pointPositions'] = []

  const bars = visible.filter(({ s }) => s.type === 'bar')
  const lines = visible.filter(({ s }) => s.type === 'line')
  const dots = visible.filter(({ s }) => s.type === 'scatter')

  if (bars.length) {
    drawBars(ctx, option, theme, bars, pointMap, plot, bandW, ticks, progress, seriesColors, pointPositions)
  }
  if (lines.length) {
    drawLines(ctx, option, theme, lines, pointMap, plot, centers, ticks, progress, seriesColors, pointPositions, xIsValue, valueXList)
  }
  if (dots.length) {
    drawScatters(ctx, theme, dots, pointMap, plot, ticks, progress, seriesColors, pointPositions, xIsValue, valueXList)
  }

  return {
    plot,
    centers,
    categories: axisCategories,
    pointPositions,
    slices: null,
    pieCenter: null,
    funnelRects: null,
    gauge: null,
    radar: null,
    legendItems,
    legendKind: 'series',
    seriesColors,
  }
}

/* ---------------- 柱状 ---------------- */

function drawBars(
  ctx: CanvasRenderingContext2D,
  option: ChartOption,
  theme: ChartTheme,
  bars: VisibleSeries[],
  pointMap: Map<number, ChartPoint[]>,
  plot: Rect,
  bandW: number,
  ticks: { min: number; max: number },
  progress: number,
  seriesColors: string[],
  out: RenderResult['pointPositions'],
) {
  // 同 stack 名归一组共享一列；没有 stack 的各占一列
  const groups: { key: string; items: VisibleSeries[] }[] = []
  for (const item of bars) {
    const stack = (item.s as ChartBarSeries).stack
    if (stack) {
      const hit = groups.find((g) => g.key === stack)
      if (hit) hit.items.push(item)
      else groups.push({ key: stack, items: [item] })
    } else {
      groups.push({ key: `__single_${item.i}`, items: [item] })
    }
  }

  const groupCount = Math.max(1, groups.length)
  const slotW = bandW * 0.68
  const barW = Math.max(2, slotW / groupCount)

  groups.forEach((group, gi) => {
    const firstPoints = pointMap.get(group.items[0].i) ?? []
    const stackAcc: number[] = new Array(firstPoints.length).fill(0)
    const isStack = group.items.length > 1 || !!(group.items[0].s as ChartBarSeries).stack

    group.items.forEach(({ s, i }) => {
      const bar = s as ChartBarSeries
      const points = pointMap.get(i) ?? []
      const color = seriesColors[i] ?? theme.colors[i % theme.colors.length]
      const fill = bar.itemStyle?.color ?? color
      const alpha = bar.itemStyle?.opacity ?? 1
      const width = bar.barWidth ?? barW
      const radius = isStack ? 0 : bar.borderRadius ?? 3

      points.forEach((p, di) => {
        if (p.value === null) return
        const cx = plot.x + bandW * (di + 0.5) - slotW / 2 + barW * (gi + 0.5)
        const zeroY = mapRange(isStack ? stackAcc[di] : 0, ticks.min, ticks.max, plot.y + plot.h, plot.y)
        const nextAcc = (isStack ? stackAcc[di] : 0) + p.value
        const topY = mapRange(nextAcc, ticks.min, ticks.max, plot.y + plot.h, plot.y)
        if (isStack) stackAcc[di] = nextAcc

        const fullH = zeroY - topY
        const h = Math.abs(fullH) < EMPTY_BAR_MIN ? EMPTY_BAR_MIN : fullH * progress
        const y = fullH >= 0 ? zeroY - h : zeroY

        ctx.save()
        ctx.globalAlpha = alpha
        ctx.fillStyle = p.style?.color ?? fill
        roundRectPath(ctx, cx - width / 2, y, width, Math.abs(h), radius)
        ctx.fill()
        ctx.restore()

        out.push({
          x: cx,
          y: y + Math.abs(h) / 2,
          seriesIndex: i,
          dataIndex: di,
        })
      })
    })
  })
}

/* ---------------- 折线 ---------------- */

function drawLines(
  ctx: CanvasRenderingContext2D,
  option: ChartOption,
  theme: ChartTheme,
  lines: VisibleSeries[],
  pointMap: Map<number, ChartPoint[]>,
  plot: Rect,
  centers: number[],
  ticks: { min: number; max: number },
  progress: number,
  seriesColors: string[],
  out: RenderResult['pointPositions'],
  xIsValue: boolean,
  valueXList: number[],
) {
  const stackAcc = new Map<string, number[]>()

  lines.forEach(({ s, i }) => {
    const line = s as ChartLineSeries
    const points = pointMap.get(i) ?? []
    const color = line.lineStyle?.color ?? seriesColors[i] ?? theme.colors[i % theme.colors.length]
    const width = line.lineStyle?.width ?? 2
    const smooth = line.smooth === true ? 0.4 : typeof line.smooth === 'number' ? line.smooth : 0
    const connectNulls = line.connectNulls === true

    // 堆叠：按点累加
    let acc: number[] | undefined
    if (line.stack) {
      acc = stackAcc.get(line.stack) ?? new Array(points.length).fill(0)
      stackAcc.set(line.stack, acc)
    }

    const coords: ({ x: number; y: number } | null)[] = points.map((p, di) => {
      const base = acc ? acc[di] : 0
      const value = p.value === null ? null : base + p.value
      if (acc && p.value !== null) acc[di] = base + p.value
      if (value === null) return null
      const x = xIsValue
        ? mapRange(
            p.xValue ?? 0,
            valueXList[0] ?? 0,
            valueXList[valueXList.length - 1] ?? 1,
            plot.x,
            plot.x + plot.w,
          )
        : centers[di] ?? plot.x
      const y = mapRange(value, ticks.min, ticks.max, plot.y + plot.h, plot.y)
      return { x, y }
    })

    // 把断点切成若干段
    const segments: { x: number; y: number }[][] = []
    let current: { x: number; y: number }[] = []
    coords.forEach((c, idx) => {
      if (c) current.push(c)
      else if (!connectNulls && current.length) {
        segments.push(current)
        current = []
      }
      void idx
    })
    if (current.length) segments.push(current)

    ctx.save()
    // 入场：从左往右揭开
    ctx.beginPath()
    ctx.rect(plot.x, plot.y - 4, plot.w * progress, plot.h + 8)
    ctx.clip()
    ctx.lineWidth = width
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.strokeStyle = color
    if (line.lineStyle?.type === 'dashed') ctx.setLineDash([6, 4])
    else if (line.lineStyle?.type === 'dotted') ctx.setLineDash([2, 3])

    for (const seg of segments) {
      ctx.beginPath()
      if (smooth > 0 && seg.length > 2) {
        traceSmoothPath(ctx, seg, smooth)
      } else {
        seg.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
      }

      // 面积填充
      if (line.areaStyle) {
        const last = seg[seg.length - 1]
        const first = seg[0]
        const baseY = mapRange(0, ticks.min, ticks.max, plot.y + plot.h, plot.y)
        ctx.save()
        ctx.lineTo(last.x, baseY)
        ctx.lineTo(first.x, baseY)
        ctx.closePath()
        const grad = ctx.createLinearGradient(0, plot.y, 0, plot.y + plot.h)
        const base = line.areaStyle.color ?? color
        grad.addColorStop(0, withAlpha(base, line.areaStyle.opacity ?? 0.28))
        grad.addColorStop(1, withAlpha(base, 0.02))
        ctx.fillStyle = grad
        ctx.fill()
        ctx.restore()
        // 重新开路径画线
        ctx.beginPath()
        if (smooth > 0 && seg.length > 2) traceSmoothPath(ctx, seg, smooth)
        else seg.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
      }
      ctx.stroke()
    }
    ctx.restore()

    // 数据点
    const showSymbol = line.showSymbol ?? points.length <= 16
    const symbolSize = line.symbolSize ?? 4
    if (showSymbol && progress > 0.98) {
      coords.forEach((c, di) => {
        if (!c) return
        ctx.save()
        ctx.beginPath()
        ctx.arc(c.x, c.y, symbolSize, 0, Math.PI * 2)
        ctx.fillStyle = theme.surface
        ctx.fill()
        ctx.lineWidth = 2
        ctx.strokeStyle = color
        ctx.stroke()
        ctx.restore()
        out.push({ x: c.x, y: c.y, seriesIndex: i, dataIndex: di })
      })
    } else {
      coords.forEach((c, di) => {
        if (c) out.push({ x: c.x, y: c.y, seriesIndex: i, dataIndex: di })
      })
    }
  })
}

/** 用二次贝塞尔把折线抹圆，t 越大越平滑 */
function traceSmoothPath(
  ctx: CanvasRenderingContext2D,
  pts: { x: number; y: number }[],
  t: number,
) {
  ctx.moveTo(pts[0].x, pts[0].y)
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i]
    const p1 = pts[i + 1]
    const mx = (p0.x + p1.x) / 2
    ctx.bezierCurveTo(
      p0.x + (mx - p0.x) * t,
      p0.y,
      p1.x - (p1.x - mx) * t,
      p1.y,
      p1.x,
      p1.y,
    )
  }
}

/* ---------------- 散点 ---------------- */

function drawScatters(
  ctx: CanvasRenderingContext2D,
  theme: ChartTheme,
  dots: VisibleSeries[],
  pointMap: Map<number, ChartPoint[]>,
  plot: Rect,
  ticks: { min: number; max: number },
  progress: number,
  seriesColors: string[],
  out: RenderResult['pointPositions'],
  xIsValue: boolean,
  valueXList: number[],
) {
  dots.forEach(({ s, i }) => {
    const scatter = s as ChartScatterSeries
    const points = pointMap.get(i) ?? []
    const color = scatter.itemStyle?.color ?? seriesColors[i] ?? theme.colors[i % theme.colors.length]
    const size = scatter.symbolSize ?? 6

    points.forEach((p, di) => {
      if (p.value === null) return
      const x = xIsValue
        ? mapRange(
            p.xValue ?? 0,
            valueXList[0] ?? 0,
            valueXList[valueXList.length - 1] ?? 1,
            plot.x,
            plot.x + plot.w,
          )
        : plot.x + (plot.w / Math.max(1, points.length)) * (di + 0.5)
      const y = mapRange(p.value, ticks.min, ticks.max, plot.y + plot.h, plot.y)

      ctx.save()
      ctx.globalAlpha = (scatter.itemStyle?.opacity ?? 0.82) * progress
      ctx.beginPath()
      ctx.arc(x, y, size, 0, Math.PI * 2)
      ctx.fillStyle = p.style?.color ?? color
      ctx.fill()
      ctx.restore()

      out.push({ x, y, seriesIndex: i, dataIndex: di })
    })
  })
}

/* ---------------- 饼图 ---------------- */

function renderPie(
  ctx: CanvasRenderingContext2D,
  option: ChartOption,
  opts: RenderOptions,
  pies: ChartSeries[],
  seriesColors: string[],
  showLegend: boolean,
): RenderResult | null {
  const { width, height, progress, theme } = opts
  const pie = pies[0] as ChartPieSeries

  // 保留原始下标：图例、命中、配色都按它对齐
  const all = (pie.data ?? [])
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => Number.isFinite(d.value))
  if (!all.length) return null
  const entries = all.filter(({ i }) => !opts.hiddenItems.has(i))
  if (!entries.length) return null

  const itemColors = all.map(
    ({ d, i }) => d.itemStyle?.color ?? theme.colors[i % theme.colors.length],
  )

  let top = 4
  top = drawTitle(ctx, option, theme, width, top)

  const legendAtBottom = option.legend?.position === 'bottom'
  const legendItems: LegendItemBox[] = []
  if (showLegend) {
    const legendY = legendAtBottom ? height - LEGEND_HEIGHT - 2 : top
    legendItems.push(
      ...drawLegend(
        ctx,
        { ...option, legend: { ...option.legend, data: all.map(({ d }) => d.name) } },
        theme,
        [],
        itemColors,
        opts.hiddenItems,
        width,
        legendY,
      ),
    )
    if (!legendAtBottom) top += LEGEND_HEIGHT
  }

  const areaTop = top
  const areaBottom = legendAtBottom ? height - LEGEND_HEIGHT : height
  const areaH = Math.max(20, areaBottom - areaTop)

  const [cxPct, cyPct] = pie.center ?? ['50%', '50%']
  const cx = resolveSize(cxPct, width, width / 2)
  const cy = areaTop + resolveSize(cyPct, areaH, areaH / 2)

  // 标签画在扇区外侧时要留出引线和文字的位置；不留白的话饼图只能缩在中间一小块
  const labelsOutside = pie.label?.show !== false && pie.label?.position !== 'inside'
  const padX = labelsOutside ? Math.min(96, width * 0.22) : 8
  const padY = labelsOutside ? 26 : 8
  const maxR = Math.max(12, Math.min(width / 2 - padX, areaH / 2 - padY))
  // 不传 radius 就把可用空间用满；传了才按百分比缩
  const radiusOpt = pie.radius ?? '100%'
  const outerR = Array.isArray(radiusOpt)
    ? resolveSize(radiusOpt[1], maxR, maxR)
    : resolveSize(radiusOpt, maxR, maxR)
  const innerR = Array.isArray(radiusOpt) ? resolveSize(radiusOpt[0], maxR, 0) : 0

  const total = entries.reduce((sum, { d }) => sum + Math.max(0, d.value), 0) || 1
  const maxRatio = Math.max(...entries.map(({ d }) => Math.max(0, d.value) / total), 1e-6)
  const pendingLabels: PieLabel[] = []
  const slices: SliceBox[] = []
  let angle = -Math.PI / 2

  entries.forEach(({ d: item, i: index }) => {
    const ratio = Math.max(0, item.value) / total
    const start = angle
    const end = angle + ratio * Math.PI * 2 * progress
    angle += ratio * Math.PI * 2

    // 玫瑰图：半径按占比线性映射到 [innerR, outerR]，最大的那片占满外径
    const r =
      pie.roseType === 'radius' ? innerR + ((outerR - innerR) * ratio) / maxRatio : outerR

    ctx.save()
    ctx.globalAlpha = item.itemStyle?.opacity ?? pie.itemStyle?.opacity ?? 1
    ctx.beginPath()
    ctx.arc(cx, cy, r, start, end)
    if (innerR > 0) ctx.arc(cx, cy, innerR, end, start, true)
    else ctx.lineTo(cx, cy)
    ctx.closePath()
    ctx.fillStyle = itemColors[index]
    ctx.fill()
    // 扇区之间留一条背景色的缝，比描边干净
    ctx.strokeStyle = theme.surface
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.restore()

    slices.push({ start, end, inner: innerR, outer: r, index })

    const showLabel = pie.label?.show !== false && progress > 0.6
    if (!showLabel || ratio < 0.02) return
    const mid = (start + end) / 2
    const percent = Math.round(ratio * 1000) / 10
    const text = formatPieLabel(pie.label?.formatter, item.name, item.value, percent)

    if (pie.label?.position === 'inside') {
      if (r - innerR > 34) {
        const lx = cx + Math.cos(mid) * ((innerR + r) / 2)
        const ly = cy + Math.sin(mid) * ((innerR + r) / 2)
        drawText(ctx, text, lx, ly, { color: '#fff', size: 11, align: 'center', weight: '500' })
      }
      return
    }

    // 外侧标签先攒着，等扇区全画完再统一排版，免得相邻标签叠在一起
    pendingLabels.push({
      text,
      ax: cx + Math.cos(mid) * (r + 4),
      ay: cy + Math.sin(mid) * (r + 4),
      x: cx + Math.cos(mid) * (r + 4),
      y: cy + Math.sin(mid) * (r + 4),
      dir: Math.cos(mid) >= 0 ? 1 : -1,
    })
  })

  drawPieLabels(ctx, pendingLabels, theme)

  return {
    plot: null,
    centers: [],
    categories: entries.map(({ d }) => d.name),
    pointPositions: [],
    slices,
    pieCenter: { x: cx, y: cy },
    funnelRects: null,
    gauge: null,
    radar: null,
    legendItems,
    legendKind: 'item',
    seriesColors,
  }
}

function formatPieLabel(
  formatter: string | undefined,
  name: string,
  value: number,
  percent: number,
): string {
  if (!formatter) return `${name} ${percent}%`
  return formatter
    .replace(/\{b\}/g, name)
    .replace(/\{c\}/g, String(value))
    .replace(/\{d\}/g, String(percent))
}

/* ---------------- 饼图外标签排版 ---------------- */

interface PieLabel {
  text: string
  /** 扇区边缘的锚点 */
  ax: number
  ay: number
  /** 折线拐点后的落字位置 */
  x: number
  y: number
  /** 1 右侧 / -1 左侧 */
  dir: number
}

/**
 * 同一侧的标签按 y 排序后强制拉开最小间距，再画折线。
 * 不做这一步的话，相邻小扇区的标签会叠成一团（玫瑰图尤其明显）。
 */
function drawPieLabels(ctx: CanvasRenderingContext2D, labels: PieLabel[], theme: ChartTheme) {
  const MIN_GAP = 14
  for (const dir of [1, -1]) {
    const side = labels.filter((l) => l.dir === dir).sort((a, b) => a.y - b.y)
    for (let i = 1; i < side.length; i++) {
      if (side[i].y - side[i - 1].y < MIN_GAP) side[i].y = side[i - 1].y + MIN_GAP
    }
    for (const l of side) {
      const elbowX = l.x + dir * 8
      ctx.save()
      ctx.strokeStyle = theme.axis
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(l.ax, l.ay)
      ctx.lineTo(elbowX, l.y)
      ctx.lineTo(elbowX + dir * 6, l.y)
      ctx.stroke()
      ctx.restore()
      drawText(ctx, l.text, elbowX + dir * 10, l.y, {
        color: theme.text2,
        size: 11,
        align: dir > 0 ? 'left' : 'right',
      })
    }
  }
}

/* ---------------- 雷达图 ---------------- */

function traceRadarPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  n: number,
  angleAt: (i: number) => number,
  shape: 'polygon' | 'circle',
) {
  ctx.beginPath()
  if (shape === 'circle') {
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    return
  }
  for (let i = 0; i < n; i++) {
    const a = angleAt(i)
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
}

function renderRadar(
  ctx: CanvasRenderingContext2D,
  option: ChartOption,
  opts: RenderOptions,
  visible: VisibleSeries[],
  seriesColors: string[],
  showLegend: boolean,
): RenderResult | null {
  const { width, height, progress, theme } = opts
  const radarOpt = option.radar
  const indicators = radarOpt?.indicator ?? []
  if (!indicators.length) return null

  let top = 4
  top = drawTitle(ctx, option, theme, width, top)

  const legendAtBottom = option.legend?.position === 'bottom'
  const legendItems: LegendItemBox[] = []
  if (showLegend) {
    const legendY = legendAtBottom ? height - LEGEND_HEIGHT - 2 : top
    legendItems.push(
      ...drawLegend(
        ctx,
        option,
        theme,
        (option.series ?? []) as ChartSeries[],
        seriesColors,
        opts.hidden,
        width,
        legendY,
      ),
    )
    if (!legendAtBottom) top += LEGEND_HEIGHT
  }

  const areaTop = top
  const areaBottom = legendAtBottom ? height - LEGEND_HEIGHT : height
  const areaH = Math.max(20, areaBottom - areaTop)

  const [cxPct, cyPct] = radarOpt?.center ?? ['50%', '50%']
  const cx = resolveSize(cxPct, width, width / 2)
  const cy = areaTop + resolveSize(cyPct, areaH, areaH / 2)

  // 轴名要占地方，半径给文字留 34px
  const maxR = Math.max(16, Math.min(width / 2, areaH / 2) - 34)
  const r = resolveSize(radarOpt?.radius, maxR, maxR)

  const n = indicators.length
  const angleAt = (i: number) => -Math.PI / 2 + (Math.PI * 2 * i) / n

  // 每个维度的上限：显式给了就用，否则取数据最大值
  const maxima = indicators.map((ind, i) => {
    if (typeof ind.max === 'number') return ind.max
    let m = 0
    for (const { s } of visible) {
      for (const d of (s as ChartRadarSeries).data ?? []) {
        const v = d.value?.[i]
        if (typeof v === 'number' && Number.isFinite(v)) m = Math.max(m, v)
      }
    }
    return m > 0 ? m : 1
  })

  const shape = radarOpt?.shape ?? 'polygon'
  const splits = Math.max(1, radarOpt?.splitNumber ?? 4)

  // 网格圈（从外到内，好让交替底色叠对）
  const splitLineShow = radarOpt?.splitLine?.show !== false
  const splitAreaShow = radarOpt?.splitArea?.show === true
  for (let k = splits; k >= 1; k--) {
    const rr = (r * k) / splits
    ctx.save()
    if (splitAreaShow && k % 2 === 0) {
      ctx.fillStyle = theme.grid
      ctx.globalAlpha = 0.3
      traceRadarPath(ctx, cx, cy, rr, n, angleAt, shape)
      ctx.fill()
      ctx.globalAlpha = 1
    }
    if (splitLineShow) {
      ctx.strokeStyle = radarOpt?.splitLine?.color ?? theme.grid
      ctx.lineWidth = 1
      traceRadarPath(ctx, cx, cy, rr, n, angleAt, shape)
      ctx.stroke()
    }
    ctx.restore()
  }

  // 轴线
  if (radarOpt?.axisLine?.show !== false) {
    ctx.save()
    ctx.strokeStyle = radarOpt?.axisLine?.color ?? theme.axis
    ctx.lineWidth = 1
    for (let i = 0; i < n; i++) {
      const a = angleAt(i)
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
      ctx.stroke()
    }
    ctx.restore()
  }

  // 轴名
  const nameColor = radarOpt?.axisName?.color ?? theme.text3
  const nameSize = radarOpt?.axisName?.fontSize ?? 11
  indicators.forEach((ind, i) => {
    const a = angleAt(i)
    const nx = cx + Math.cos(a) * (r + 14)
    const ny = cy + Math.sin(a) * (r + 14)
    const cos = Math.cos(a)
    const align: CanvasTextAlign = Math.abs(cos) < 0.24 ? 'center' : cos > 0 ? 'left' : 'right'
    drawText(ctx, ind.name, nx, ny, { color: nameColor, size: nameSize, align })
  })

  // 数据多边形
  const polygons: RadarBox['polygons'] = []
  visible.forEach(({ s, i }) => {
    const series = s as ChartRadarSeries
    const color = seriesColors[i] ?? theme.colors[i % theme.colors.length]
    for (const item of series.data ?? []) {
      const pts = indicators.map((_, k) => {
        const max = maxima[k] || 1
        const raw = item.value?.[k]
        const v = typeof raw === 'number' && Number.isFinite(raw) ? raw : 0
        const rr = (Math.max(0, Math.min(v, max)) / max) * r * progress
        const a = angleAt(k)
        return { x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr, value: v }
      })

      ctx.save()
      ctx.beginPath()
      pts.forEach((p, k) => (k === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
      ctx.closePath()
      const fillable = item.areaStyle !== null && series.areaStyle !== null
      if (fillable) {
        const alpha = item.areaStyle?.opacity ?? series.areaStyle?.opacity ?? 0.22
        ctx.fillStyle = withAlpha(item.itemStyle?.color ?? color, alpha)
        ctx.fill()
      }
      ctx.strokeStyle = item.itemStyle?.color ?? color
      ctx.lineWidth = series.lineStyle?.width ?? 2
      ctx.lineJoin = 'round'
      ctx.stroke()

      if (progress > 0.98) {
        const symbolSize = series.symbolSize ?? 3.5
        ctx.fillStyle = theme.surface
        ctx.strokeStyle = item.itemStyle?.color ?? color
        ctx.lineWidth = 2
        for (const p of pts) {
          ctx.beginPath()
          ctx.arc(p.x, p.y, symbolSize, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        }
      }
      ctx.restore()

      polygons.push({
        seriesIndex: i,
        name: item.name ?? series.name ?? seriesName(i),
        points: pts,
      })
    }
  })

  return {
    plot: null,
    centers: [],
    categories: indicators.map((d) => d.name),
    pointPositions: [],
    slices: null,
    pieCenter: null,
    funnelRects: null,
    gauge: null,
    radar: {
      cx,
      cy,
      r,
      axes: indicators.map((ind, i) => ({ name: ind.name, angle: angleAt(i) })),
      polygons,
    },
    legendItems,
    legendKind: 'series',
    seriesColors,
  }
}

/* ---------------- 仪表盘 ---------------- */

function formatGaugeDetail(formatter: string | undefined, value: number): string {
  if (!formatter) return String(Math.round(value * 100) / 100)
  return formatter.replace(/\{value\}/g, String(value))
}

function renderGauge(
  ctx: CanvasRenderingContext2D,
  option: ChartOption,
  opts: RenderOptions,
  series: ChartGaugeSeries,
  color: string,
): RenderResult | null {
  const { width, height, progress, theme } = opts
  const item = series.data?.[0]
  if (!item || !Number.isFinite(item.value)) return null

  let top = 4
  top = drawTitle(ctx, option, theme, width, top)

  const areaTop = top
  const areaH = Math.max(24, height - areaTop - 6)

  const [cxPct, cyPct] = series.center ?? ['50%', '54%']
  const cx = resolveSize(cxPct, width, width / 2)
  const cy = areaTop + resolveSize(cyPct, areaH, areaH / 2)

  const maxR = Math.max(24, Math.min(width / 2, areaH / 2) - 18)
  const r = resolveSize(series.radius, maxR, maxR)

  const min = series.min ?? 0
  const max = series.max ?? 100
  const span = max - min || 1
  const toRad = (d: number) => (d * Math.PI) / 180
  // 与 ECharts 同语义：角度按数学惯例（逆时针为正），canvas 里取负
  const startDeg = series.startAngle ?? 225
  const endDeg = series.endAngle ?? -45
  const a0 = toRad(-startDeg)
  const sweep = toRad((((startDeg - endDeg) % 360) + 360) % 360)
  const ratio = Math.min(Math.max((item.value - min) / span, 0), 1)
  const valueAngle = a0 + sweep * ratio * progress

  const ringW = series.axisLine?.width ?? Math.max(8, r * 0.16)
  const trackColor = series.axisLine?.trackColor ?? withAlpha(theme.axis, 0.3)
  const ringColor = series.itemStyle?.color ?? series.axisLine?.color ?? color
  const ringR = Math.max(4, r - ringW / 2)

  ctx.save()
  ctx.lineWidth = ringW
  ctx.lineCap = 'butt'
  ctx.strokeStyle = trackColor
  ctx.beginPath()
  ctx.arc(cx, cy, ringR, a0, a0 + sweep)
  ctx.stroke()
  if (series.progress !== false && ratio > 0) {
    ctx.strokeStyle = ringColor
    ctx.beginPath()
    ctx.arc(cx, cy, ringR, a0, valueAngle)
    ctx.stroke()
  }
  ctx.restore()

  // 刻度线
  const splitNumber = Math.max(1, series.splitNumber ?? 5)
  const tickOuter = Math.max(8, r - ringW - 5)
  if (series.axisTick?.show !== false) {
    ctx.save()
    ctx.lineWidth = 1
    for (let i = 0; i <= splitNumber; i++) {
      const a = a0 + (sweep * i) / splitNumber
      const major = i === 0 || i === splitNumber
      const len = major ? 7 : 4
      ctx.strokeStyle = withAlpha(theme.axis, major ? 0.95 : 0.5)
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(a) * (tickOuter - len), cy + Math.sin(a) * (tickOuter - len))
      ctx.lineTo(cx + Math.cos(a) * tickOuter, cy + Math.sin(a) * tickOuter)
      ctx.stroke()
    }
    ctx.restore()
  }

  // 刻度文字
  if (series.axisLabel?.show !== false) {
    const dist = series.axisLabel?.distance ?? 17
    for (let i = 0; i <= splitNumber; i++) {
      const a = a0 + (sweep * i) / splitNumber
      const v = min + (span * i) / splitNumber
      drawText(
        ctx,
        formatAxisValue(v, span / splitNumber),
        cx + Math.cos(a) * (tickOuter - dist),
        cy + Math.sin(a) * (tickOuter - dist),
        {
          color: series.axisLabel?.color ?? theme.text3,
          size: series.axisLabel?.fontSize ?? 10,
          align: 'center',
        },
      )
    }
  }

  // 指针
  if (series.pointer?.show !== false) {
    const len = resolveSize(series.pointer?.length, r, r * 0.6)
    const halfW = (series.pointer?.width ?? 4) / 2
    const tipX = cx + Math.cos(valueAngle) * len
    const tipY = cy + Math.sin(valueAngle) * len
    const nx = Math.cos(valueAngle + Math.PI / 2)
    const ny = Math.sin(valueAngle + Math.PI / 2)
    const pointerColor = series.pointer?.color ?? theme.text
    ctx.save()
    ctx.fillStyle = pointerColor
    ctx.beginPath()
    ctx.moveTo(tipX, tipY)
    ctx.lineTo(cx + nx * halfW, cy + ny * halfW)
    ctx.lineTo(cx - nx * halfW, cy - ny * halfW)
    ctx.closePath()
    ctx.fill()
    ctx.beginPath()
    ctx.arc(cx, cy, Math.max(3, halfW + 1.5), 0, Math.PI * 2)
    ctx.fillStyle = theme.surface
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = pointerColor
    ctx.stroke()
    ctx.restore()
  }

  // 中央数值
  const detailSize = series.detail?.fontSize ?? Math.max(16, Math.round(r * 0.24))
  const detailY = cy + (series.detail?.offsetY ?? r * 0.34)
  if (series.detail?.show !== false) {
    drawText(ctx, formatGaugeDetail(series.detail?.formatter, item.value), cx, detailY, {
      color: series.detail?.color ?? theme.text,
      size: detailSize,
      align: 'center',
      weight: '600',
    })
  }

  // 系列名
  const titleText = item.name ?? series.name
  if (series.title?.show !== false && titleText) {
    drawText(ctx, titleText, cx, cy + (series.title?.offsetY ?? r * 0.34 + detailSize * 0.95), {
      color: series.title?.color ?? theme.text3,
      size: series.title?.fontSize ?? 11,
      align: 'center',
    })
  }

  return {
    plot: null,
    centers: [],
    categories: [titleText ?? ''],
    pointPositions: [],
    slices: null,
    pieCenter: null,
    funnelRects: null,
    gauge: {
      cx,
      cy,
      r,
      value: item.value,
      name: titleText ?? '',
      min,
      max,
    },
    radar: null,
    legendItems: [],
    legendKind: 'series',
    seriesColors: [ringColor],
  }
}

/* ---------------- 漏斗图 ---------------- */

function formatFunnelLabel(
  formatter: string | undefined,
  name: string,
  value: number,
  max: number,
): string {
  if (!formatter) return `${name} ${value}`
  const percent = Math.round((value / (max || 1)) * 1000) / 10
  return formatter
    .replace(/\{b\}/g, name)
    .replace(/\{c\}/g, String(value))
    .replace(/\{d\}/g, String(percent))
}

function renderFunnel(
  ctx: CanvasRenderingContext2D,
  option: ChartOption,
  opts: RenderOptions,
  series: ChartFunnelSeries,
  seriesColors: string[],
  showLegend: boolean,
): RenderResult | null {
  const { width, height, progress, theme } = opts
  const raw = (series.data ?? []).filter((d) => Number.isFinite(d.value))
  if (!raw.length) return null

  const sorted = [...raw]
  if (series.sort !== 'none') {
    sorted.sort((a, b) =>
      series.sort === 'ascending' ? a.value - b.value : b.value - a.value,
    )
  }
  const maxV = Math.max(...sorted.map((d) => Math.abs(d.value))) || 1
  const itemColors = sorted.map(
    (d, i) => d.itemStyle?.color ?? theme.colors[i % theme.colors.length],
  )

  let top = 4
  top = drawTitle(ctx, option, theme, width, top)

  const legendAtBottom = option.legend?.position === 'bottom'
  const legendItems: LegendItemBox[] = []
  if (showLegend) {
    const legendY = legendAtBottom ? height - LEGEND_HEIGHT - 2 : top
    legendItems.push(
      ...drawLegend(
        ctx,
        { ...option, legend: { ...option.legend, data: sorted.map((d) => d.name) } },
        theme,
        [],
        itemColors,
        opts.hiddenItems,
        width,
        legendY,
      ),
    )
    if (!legendAtBottom) top += LEGEND_HEIGHT
  }

  const areaTop = top
  const areaBottom = legendAtBottom ? height - LEGEND_HEIGHT : height
  const areaH = Math.max(20, areaBottom - areaTop)

  const labelSide = series.label?.position ?? 'inside'
  // 标签在外侧时，两侧要留出写字的宽度
  const sidePad = labelSide === 'inside' ? 12 : Math.min(110, width * 0.24)
  const availW = Math.max(40, width - sidePad * 2)
  const maxW = Math.min(resolveSize(series.width, availW, availW * 0.72), availW)
  const minW = resolveSize(series.minSize, maxW, maxW * 0.22)
  const widest = resolveSize(series.maxSize, maxW, maxW)
  const gap = Math.max(0, series.gap ?? 2)

  // 被图例关掉的层跳过，但仍要占位，否则剩下的层会「跳」上去
  const layers = sorted.map((d, i) => ({ d, i })).filter(({ i }) => !opts.hiddenItems.has(i))
  if (!layers.length) return null

  const n = sorted.length
  const layerH = Math.max(6, (areaH - gap * (n - 1)) / n)
  const leftOpt = series.left
  const centerX = leftOpt
    ? resolveSize(leftOpt, width, width / 2) + maxW / 2
    : width / 2

  const widthOf = (v: number) => minW + ((widest - minW) * Math.abs(v)) / maxV
  const widths = sorted.map((d) => widthOf(d.value))

  const boxes: FunnelBox[] = []
  layers.forEach(({ d: item, i }) => {
    const wTop = widths[i]
    const wBottom = i + 1 < n ? widths[i + 1] : widths[i] * 0.86
    const y = areaTop + i * (layerH + gap)
    const h = layerH * progress
    const color = itemColors[i]

    ctx.save()
    ctx.globalAlpha = item.itemStyle?.opacity ?? 1
    ctx.beginPath()
    ctx.moveTo(centerX - wTop / 2, y)
    ctx.lineTo(centerX + wTop / 2, y)
    ctx.lineTo(centerX + wBottom / 2, y + h)
    ctx.lineTo(centerX - wBottom / 2, y + h)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
    ctx.strokeStyle = theme.surface
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.restore()

    boxes.push({ x: centerX - wTop / 2, y, w: wTop, h: layerH, index: i, name: item.name, value: item.value })

    if (series.label?.show === false || progress <= 0.6) return
    const text = formatFunnelLabel(series.label?.formatter, item.name, item.value, maxV)
    if (labelSide === 'inside') {
      if (wTop > 60) {
        drawText(ctx, text, centerX, y + layerH / 2, {
          color: '#fff',
          size: 11,
          align: 'center',
          weight: '500',
        })
      }
    } else {
      const dir = labelSide === 'left' ? -1 : 1
      drawText(ctx, text, centerX + (dir * wTop) / 2 + dir * 8, y + layerH / 2, {
        color: theme.text2,
        size: 11,
        align: dir > 0 ? 'left' : 'right',
      })
    }
  })

  return {
    plot: null,
    centers: [],
    categories: sorted.map((d) => d.name),
    pointPositions: [],
    slices: null,
    pieCenter: null,
    funnelRects: boxes,
    gauge: null,
    radar: null,
    legendItems,
    legendKind: 'item',
    seriesColors: itemColors,
  }
}

/** 点在多边形内（射线法），雷达图 tooltip 用 */
function pointInPolygon(x: number, y: number, pts: { x: number; y: number }[]): boolean {
  let inside = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i].x
    const yi = pts[i].y
    const xj = pts[j].x
    const yj = pts[j].y
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-9) + xi) {
      inside = !inside
    }
  }
  return inside
}

/* ---------------- 命中检测 ---------------- */

/** 找鼠标位置对应的 tooltip 内容；没有命中返回 null */
export function hitTest(
  res: RenderResult,
  option: ChartOption,
  x: number,
  y: number,
  hidden: Set<number>,
): ChartHit | null {
  const allSeries = (option.series ?? []) as ChartSeries[]
  const tooltip = option.tooltip

  /* 漏斗图：按层矩形命中 */
  if (res.funnelRects) {
    const box = res.funnelRects.find(
      (b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h,
    )
    if (!box) return null
    const funnel = allSeries.find((s) => s.type === 'funnel') as ChartFunnelSeries | undefined
    const formatted = tooltip?.formatter?.({
      name: box.name,
      seriesName: funnel?.name ?? '',
      value: box.value,
      dataIndex: box.index,
    })
    return {
      x,
      y,
      title: formatted ?? box.name,
      rows: formatted
        ? []
        : [
            {
              name: box.name,
              value: tooltip?.valueFormatter?.(box.value, box.name) ?? String(box.value),
              color: res.seriesColors[box.index] ?? '',
            },
          ],
    }
  }

  /* 仪表盘：落在圆内就给读数 */
  if (res.gauge) {
    const g = res.gauge
    if (Math.hypot(x - g.cx, y - g.cy) > g.r + 6) return null
    return {
      x,
      y,
      title: g.name || chartLabels().current,
      rows: [
        {
          name: g.name || chartLabels().value,
          value: tooltip?.valueFormatter?.(g.value, g.name) ?? String(g.value),
          color: res.seriesColors[0] ?? '',
        },
      ],
    }
  }

  /* 雷达图：点在哪个多边形里就给哪个系列 */
  if (res.radar) {
    for (const poly of res.radar.polygons) {
      if (!pointInPolygon(x, y, poly.points)) continue
      return {
        x,
        y,
        title: poly.name,
        rows: poly.points.map((p, k) => ({
          name: res.radar?.axes[k]?.name ?? '',
          value: String(p.value),
          color: res.seriesColors[poly.seriesIndex] ?? '',
        })),
      }
    }
    return null
  }

  /* 饼图：按极坐标判断落在哪个扇区 */
  if (res.slices && res.pieCenter) {
    const dx = x - res.pieCenter.x
    const dy = y - res.pieCenter.y
    const dist = Math.hypot(dx, dy)
    let angle = Math.atan2(dy, dx)
    if (angle < -Math.PI / 2) angle += Math.PI * 2
    const slice = res.slices.find(
      (s) => dist >= s.inner - 2 && dist <= s.outer + 2 && angle >= s.start && angle <= s.end,
    )
    if (!slice) return null
    const pie = allSeries.find((s) => s.type === 'pie') as ChartPieSeries | undefined
    const item = pie?.data?.[slice.index]
    if (!item) return null
    const total = (pie?.data ?? []).reduce((sum, d) => sum + Math.max(0, d.value), 0) || 1
    const percent = Math.round((item.value / total) * 1000) / 10
    const formatted = tooltip?.formatter?.({
      name: item.name,
      seriesName: pie?.name ?? '',
      value: item.value,
      dataIndex: slice.index,
      percent,
    })
    return {
      x,
      y,
      title: formatted ?? item.name,
      rows: formatted
        ? []
        : [
            {
              name: tooltip?.valueFormatter?.(item.value, item.name) ?? String(item.value),
              value: `${percent}%`,
              color: res.seriesColors[0] ?? '',
              percent,
            },
          ],
    }
  }

  if (!res.plot || !res.centers.length) {
    // 数值 x 轴没有 centers，用散点位置兜底
    const near = nearestPoint(res, x, y)
    if (!near) return null
    return buildItemHit(res, option, allSeries, near, x, y, hidden)
  }

  const trigger = tooltip?.trigger ?? 'axis'
  if (trigger === 'item') {
    const near = nearestPoint(res, x, y)
    if (!near) return null
    return buildItemHit(res, option, allSeries, near, x, y, hidden)
  }

  /* axis：找最近的类目列 */
  let bestIdx = -1
  let bestDist = Infinity
  res.centers.forEach((cx, i) => {
    const d = Math.abs(cx - x)
    if (d < bestDist) {
      bestDist = d
      bestIdx = i
    }
  })
  if (bestIdx < 0) return null
  const halfBand = res.centers.length > 1 ? (res.centers[1] - res.centers[0]) / 2 : 40
  if (bestDist > Math.max(halfBand, 24)) return null

  const rows: ChartHit['rows'] = []
  allSeries.forEach((s, i) => {
    if (hidden.has(i) || s.type === 'pie') return
    const points = toPoints((s as ChartLineSeries).data, res.categories)
    const p = points[bestIdx]
    if (!p || p.value === null) return
    rows.push({
      name: s.name || seriesName(i),
      value: tooltip?.valueFormatter?.(p.value, s.name ?? '') ?? String(p.value),
      color: res.seriesColors[i] ?? '',
    })
  })
  if (!rows.length) return null

  const title = res.categories[bestIdx] ?? ''
  const formatted = tooltip?.formatter?.({
    name: title,
    seriesName: rows.map((r) => r.name).join(' / '),
    value: 0,
    dataIndex: bestIdx,
  })
  return { x: res.centers[bestIdx], y, title: formatted ?? title, rows }
}

function nearestPoint(res: RenderResult, x: number, y: number) {
  let best: RenderResult['pointPositions'][number] | null = null
  let bestDist = HIT_RADIUS
  for (const p of res.pointPositions) {
    const d = Math.hypot(p.x - x, p.y - y)
    if (d < bestDist) {
      bestDist = d
      best = p
    }
  }
  return best
}

function buildItemHit(
  res: RenderResult,
  option: ChartOption,
  allSeries: ChartSeries[],
  near: RenderResult['pointPositions'][number],
  x: number,
  y: number,
  hidden: Set<number>,
): ChartHit | null {
  const s = allSeries[near.seriesIndex]
  if (!s || hidden.has(near.seriesIndex) || s.type === 'pie') return null
  const points = toPoints((s as ChartLineSeries).data, res.categories)
  const p = points[near.dataIndex]
  if (!p || p.value === null) return null
  const tooltip = option.tooltip
  const formatted = tooltip?.formatter?.({
    name: p.name,
    seriesName: s.name ?? '',
    value: p.value,
    dataIndex: near.dataIndex,
  })
  return {
    x,
    y,
    title: formatted ?? (s.name || p.name),
    rows: formatted
      ? []
      : [
          {
            name: p.name,
            value: tooltip?.valueFormatter?.(p.value, s.name ?? '') ?? String(p.value),
            color: res.seriesColors[near.seriesIndex] ?? '',
          },
        ],
  }
}

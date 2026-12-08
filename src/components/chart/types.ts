/* 图表类型定义
 *
 * 刻意对齐 ECharts 的 option 结构：同一份配置改掉 series.type 之外的写法基本不用动，
 * 就能从 ECharts 搬过来。只覆盖「画得出来」的常用子集，没实现的字段留了位置但会被忽略。
 */

/** 支持的类型 */
export type ChartSeriesType =
  | 'line'
  | 'bar'
  | 'pie'
  | 'scatter'
  | 'radar'
  | 'gauge'
  | 'funnel'

/** 轴标签 */
export interface ChartAxisLabel {
  show?: boolean
  color?: string
  fontSize?: number
  /** 数字格式化：内置 'k' 千分位 / 'percent' 百分比，或自定义函数 */
  formatter?: 'k' | 'percent' | ((value: number | string, index: number) => string)
  /** 标签旋转角度（度） */
  rotate?: number
}

/** 坐标轴 */
export interface ChartAxis {
  /** category 类目轴 / value 数值轴，默认 x 为类目、y 为数值 */
  type?: 'category' | 'value'
  name?: string
  /** 类目数据（type 为 category 时用） */
  data?: (string | number)[]
  /** 'dataMin' / 'dataMax' 取数据极值 */
  min?: number | 'dataMin'
  max?: number | 'dataMax'
  /** 建议的刻度段数，实际会取整到 1 / 2 / 5 × 10^n */
  splitNumber?: number
  /** 类目轴两端是否留白，默认 true（柱状图需要） */
  boundaryGap?: boolean
  axisLabel?: ChartAxisLabel
  /** 轴线 */
  axisLine?: { show?: boolean; color?: string }
  /** 网格线（y 轴默认开，x 轴默认关） */
  splitLine?: { show?: boolean; color?: string; dashed?: boolean }
}

/** 单个数据点的样式覆盖 */
export interface ChartItemStyle {
  color?: string
  opacity?: number
}

/** 数据点：数字、[x, y] 二元组、或带样式的对象 */
export type ChartDataItem =
  | number
  | null
  | [number | string, number | null]
  | { value: number | null | [number | string, number | null]; name?: string; itemStyle?: ChartItemStyle }

/** 折线图系列 */
export interface ChartLineSeries {
  type: 'line'
  name?: string
  data: ChartDataItem[]
  /** 平滑曲线，true 等价 0.4 */
  smooth?: boolean | number
  /** 堆叠分组名，同名系列堆叠 */
  stack?: string
  /** 是否显示数据点，默认 false（点数少时自动开） */
  showSymbol?: boolean
  symbolSize?: number
  /** 面积填充，null 表示不填 */
  areaStyle?: { color?: string; opacity?: number } | null
  lineStyle?: { width?: number; type?: 'solid' | 'dashed' | 'dotted'; color?: string }
  itemStyle?: ChartItemStyle
  /** 空值处是否连线，默认 false（断开） */
  connectNulls?: boolean
}

/** 柱状图系列 */
export interface ChartBarSeries {
  type: 'bar'
  name?: string
  data: ChartDataItem[]
  /** 堆叠分组名 */
  stack?: string
  /** 柱宽（px），不填按类目宽度自动算 */
  barWidth?: number
  /** 圆角半径 */
  borderRadius?: number
  itemStyle?: ChartItemStyle
}

/** 饼图数据项 */
export interface ChartPieDataItem {
  name: string
  value: number
  itemStyle?: ChartItemStyle
}

/** 饼图系列 */
export interface ChartPieSeries {
  type: 'pie'
  name?: string
  data: ChartPieDataItem[]
  /** 半径：'60%' 或 ['40%', '68%']（内径, 外径），数组即环形 */
  radius?: string | [string, string]
  /** 圆心：['50%', '50%'] */
  center?: [string, string]
  /** 南丁格尔玫瑰图 */
  roseType?: 'radius' | 'area' | false
  /** 标签 */
  label?: { show?: boolean; position?: 'outside' | 'inside'; formatter?: string }
  itemStyle?: ChartItemStyle
}

/** 散点图系列 */
export interface ChartScatterSeries {
  type: 'scatter'
  name?: string
  data: ChartDataItem[]
  symbolSize?: number
  itemStyle?: ChartItemStyle
}

/** 雷达图的一个维度 */
export interface ChartRadarIndicator {
  name: string
  /** 该维度的最大值，不填按数据最大值取整 */
  max?: number
  min?: number
}

/** 雷达图数据项：value 按 indicator 顺序给出 */
export interface ChartRadarDataItem {
  name?: string
  value: number[]
  itemStyle?: ChartItemStyle
  areaStyle?: { opacity?: number } | null
}

/** 雷达图系列 */
export interface ChartRadarSeries {
  type: 'radar'
  name?: string
  data: ChartRadarDataItem[]
  /** 拐点大小 */
  symbolSize?: number
  /** 线宽 */
  lineStyle?: { width?: number }
  itemStyle?: ChartItemStyle
  /** 是否填充，默认开 */
  areaStyle?: { opacity?: number } | null
}

/** 雷达坐标系 */
export interface ChartRadar {
  indicator: ChartRadarIndicator[]
  /** 外框形状 */
  shape?: 'polygon' | 'circle'
  /** 网格圈数 */
  splitNumber?: number
  center?: [string, string]
  radius?: string
  /** 轴名与轴的距离 */
  nameGap?: number
  axisName?: { color?: string; fontSize?: number }
  splitLine?: { show?: boolean; color?: string }
  splitArea?: { show?: boolean }
  axisLine?: { show?: boolean; color?: string }
}

/** 仪表盘数据项（只用第一项） */
export interface ChartGaugeDataItem {
  name?: string
  value: number
  itemStyle?: ChartItemStyle
}

/** 仪表盘系列 */
export interface ChartGaugeSeries {
  type: 'gauge'
  name?: string
  data: ChartGaugeDataItem[]
  min?: number
  max?: number
  /** 起始角度（度，0 在 3 点钟方向，顺时针） */
  startAngle?: number
  endAngle?: number
  /** 刻度段数 */
  splitNumber?: number
  radius?: string
  center?: [string, string]
  /** 进度环：只画到当前值 */
  progress?: boolean
  /** 环宽 */
  axisLine?: { width?: number; color?: string; trackColor?: string }
  /** 指针 */
  pointer?: { show?: boolean; width?: number; length?: string; color?: string }
  /** 刻度线 */
  axisTick?: { show?: boolean }
  /** 刻度文字 */
  axisLabel?: { show?: boolean; color?: string; fontSize?: number; distance?: number }
  /** 中央数值 */
  detail?: { show?: boolean; formatter?: string; fontSize?: number; color?: string; offsetY?: number }
  /** 系列名 */
  title?: { show?: boolean; fontSize?: number; color?: string; offsetY?: number }
  itemStyle?: ChartItemStyle
}

/** 漏斗图数据项 */
export interface ChartFunnelDataItem {
  name: string
  value: number
  itemStyle?: ChartItemStyle
}

/** 漏斗图系列 */
export interface ChartFunnelSeries {
  type: 'funnel'
  name?: string
  data: ChartFunnelDataItem[]
  /** 排序方式，默认 descending（大在上） */
  sort?: 'descending' | 'ascending' | 'none'
  /** 层与层的间距（px） */
  gap?: number
  /** 最窄处的宽度百分比 */
  minSize?: string
  /** 最宽处的宽度百分比 */
  maxSize?: string
  /** 漏斗左右位置，默认居中 */
  left?: string
  width?: string
  label?: { show?: boolean; position?: 'inside' | 'right' | 'left'; formatter?: string }
  itemStyle?: ChartItemStyle
}

export type ChartSeries =
  | ChartLineSeries
  | ChartBarSeries
  | ChartPieSeries
  | ChartScatterSeries
  | ChartRadarSeries
  | ChartGaugeSeries
  | ChartFunnelSeries

/** 标题 */
export interface ChartTitle {
  show?: boolean
  text?: string
  subtext?: string
  left?: 'left' | 'center' | 'right'
  color?: string
  fontSize?: number
}

/** 提示框 */
export interface ChartTooltip {
  show?: boolean
  /** axis：按类目整列提示（折线 / 柱状）；item：按单个数据项提示（饼图 / 散点） */
  trigger?: 'axis' | 'item'
  /** 数值格式化，例如 (v) => `${v} 人` */
  valueFormatter?: (value: number, name: string) => string
  /** 自定义文本：返回纯文本，\n 会换行（不解析 HTML，避免 XSS） */
  formatter?: (params: {
    name: string
    seriesName: string
    value: number
    dataIndex: number
    percent?: number
  }) => string
  /** 跟随鼠标还是固定在左上角 */
  confine?: boolean
}

/** 图例 */
export interface ChartLegend {
  show?: boolean
  /** 指定显示哪些系列名，不填则全部 */
  data?: string[]
  position?: 'top' | 'bottom'
  /** 图例图标形状 */
  icon?: 'circle' | 'rect' | 'roundRect'
}

/** 绘图区边距 */
export interface ChartGrid {
  left?: number
  right?: number
  top?: number
  bottom?: number
}

/** 图表配置（ECharts option 的子集） */
export interface ChartOption {
  title?: ChartTitle
  tooltip?: ChartTooltip
  legend?: ChartLegend
  grid?: ChartGrid
  /** 系列配色，不填用主题色板 */
  color?: string[]
  xAxis?: ChartAxis | ChartAxis[]
  yAxis?: ChartAxis | ChartAxis[]
  /** 雷达坐标系（series.type 为 radar 时必填） */
  radar?: ChartRadar
  series: ChartSeries[]
}

/* ---------------- 运行时（渲染结果） ---------------- */

/** 归一化后的数据点 */
export interface ChartPoint {
  /** 数值；null 表示空点（折线在此断开） */
  value: number | null
  /** 类目名或 x 值 */
  name: string
  /** 数值轴上的 x（散点、[x, y] 数据、type: 'value' 的 x 轴用） */
  xValue?: number
  /** 原始 itemStyle */
  style?: ChartItemStyle
}

/** tooltip 命中结果 */
export interface ChartHit {
  /** 相对画布左上角的定位点 */
  x: number
  y: number
  /** 标题行 */
  title: string
  /** 明细行 */
  rows: { name: string; value: string; color: string; percent?: number }[]
}

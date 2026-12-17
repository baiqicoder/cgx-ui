import { zhCN } from '../config-provider/locales'

/**
 * 图表内置文案（系列默认名 / 当前值 / 大数单位）。
 * render.ts、scale.ts 是纯函数模块，拿不到 Vue 上下文，
 * 所以由 Chart.vue 在 setup 与语言切换时写进来。
 * 默认值取中文文案包，不在本模块里再写一份中文。
 */
export interface ChartLabels {
  /** 系列默认名模板，{index} 从 1 开始 */
  series: string
  current: string
  value: string
  /** 大数单位：['', '万', '亿'] / ['', 'K', 'M'] */
  units: string[]
}

let labels: ChartLabels = {
  series: zhCN.chartSeries,
  current: zhCN.chartCurrent,
  value: zhCN.chartValue,
  units: zhCN.chartUnits,
}

export const setChartLabels = (next: ChartLabels) => {
  labels = next
}

export const chartLabels = (): ChartLabels => labels

/** 系列默认名：系列 1 / Series 1 */
export const seriesName = (index: number): string =>
  labels.series.replace('{index}', String(index + 1))

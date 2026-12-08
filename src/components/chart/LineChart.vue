<script setup lang="ts">
/* 折线图：CgxChart 的薄封装，把 series.type 钉死成 line
 * 其余配置（xAxis / yAxis / tooltip / legend …）原样透传，写法与 ECharts 一致。
 */
import { computed } from 'vue'
import CgxChart from './Chart.vue'
import type { ChartHit, ChartLineSeries, ChartOption } from './types'

defineOptions({ name: 'CgxLineChart', inheritAttrs: false })

type LineSeriesInput = Omit<ChartLineSeries, 'type'> & { type?: 'line' }

const props = withDefaults(
  defineProps<{
    series: LineSeriesInput[]
    xAxis?: ChartOption['xAxis']
    yAxis?: ChartOption['yAxis']
    title?: ChartOption['title']
    legend?: ChartOption['legend']
    grid?: ChartOption['grid']
    tooltip?: ChartOption['tooltip']
    color?: string[]
    height?: number | string
    animation?: boolean
    animationDuration?: number
    showTooltip?: boolean
    legendClickable?: boolean
    /** 平滑曲线，默认开 */
    smooth?: boolean
    /** 面积填充，默认开 */
    area?: boolean
  }>(),
  {
    height: 300,
    animation: true,
    animationDuration: 640,
    showTooltip: true,
    legendClickable: true,
    smooth: true,
    area: true,
  },
)

const emit = defineEmits<{ (e: 'item-click', hit: ChartHit): void }>()

const merged = computed<ChartOption>(() => ({
  title: props.title,
  legend: props.legend,
  grid: props.grid,
  tooltip: props.tooltip,
  color: props.color,
  xAxis: props.xAxis,
  yAxis: props.yAxis,
  series: (props.series ?? []).map((s) => ({
    smooth: props.smooth,
    areaStyle: props.area ? {} : null,
    ...s,
    type: 'line' as const,
  })),
}))
</script>

<template>
  <CgxChart
    v-bind="$attrs"
    :option="merged"
    :height="height"
    :animation="animation"
    :animation-duration="animationDuration"
    :show-tooltip="showTooltip"
    :legend-clickable="legendClickable"
    @item-click="emit('item-click', $event)"
  />
</template>

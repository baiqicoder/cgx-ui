<script setup lang="ts">
/* 面积图：折线 + 面积填充的常用形态，系列自动带 areaStyle
 * 想看纯折线就把 area 关掉，或直接用 LineChart。
 */
import { computed } from 'vue'
import CgxChart from './Chart.vue'
import type { ChartHit, ChartLineSeries, ChartOption } from './types'

defineOptions({ name: 'CgxAreaChart', inheritAttrs: false })

type AreaSeriesInput = Omit<ChartLineSeries, 'type'> & { type?: 'line' }

const props = withDefaults(
  defineProps<{
    series: AreaSeriesInput[]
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
    /** 填充浓度 0~1 */
    opacity?: number
    /** 折线宽度 */
    lineWidth?: number
  }>(),
  {
    height: 300,
    animation: true,
    animationDuration: 640,
    showTooltip: true,
    legendClickable: true,
    smooth: true,
    opacity: 0.32,
    lineWidth: 2,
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
    lineStyle: { width: props.lineWidth, ...s.lineStyle },
    areaStyle: { opacity: props.opacity, ...s.areaStyle },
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

<script setup lang="ts">
/* 柱状图：CgxChart 的薄封装，series.type 固定为 bar
 * 支持多系列并排、同 stack 名堆叠，配置写法与 ECharts 一致。
 */
import { computed } from 'vue'
import CgxChart from './Chart.vue'
import type { ChartBarSeries, ChartHit, ChartOption } from './types'

defineOptions({ name: 'CgxBarChart', inheritAttrs: false })

type BarSeriesInput = Omit<ChartBarSeries, 'type'> & { type?: 'bar' }

const props = withDefaults(
  defineProps<{
    series: BarSeriesInput[]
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
    /** 柱顶圆角，默认 3 */
    borderRadius?: number
  }>(),
  {
    height: 300,
    animation: true,
    animationDuration: 640,
    showTooltip: true,
    legendClickable: true,
    borderRadius: 3,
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
    borderRadius: props.borderRadius,
    ...s,
    type: 'bar' as const,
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

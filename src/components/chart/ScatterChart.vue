<script setup lang="ts">
/* 散点图：CgxChart 的薄封装，series.type 固定为 scatter
 * 数据写 [x, y] 二元组即可，xAxis 会自动切成数值轴。
 */
import { computed } from 'vue'
import CgxChart from './Chart.vue'
import type { ChartHit, ChartOption, ChartScatterSeries } from './types'

defineOptions({ name: 'CgxScatterChart', inheritAttrs: false })

type ScatterSeriesInput = Omit<ChartScatterSeries, 'type'> & { type?: 'scatter' }

const props = withDefaults(
  defineProps<{
    series: ScatterSeriesInput[]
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
    /** 点半径 */
    symbolSize?: number
  }>(),
  {
    height: 300,
    animation: true,
    animationDuration: 640,
    showTooltip: true,
    legendClickable: true,
    symbolSize: 6,
  },
)

const emit = defineEmits<{ (e: 'item-click', hit: ChartHit): void }>()

const merged = computed<ChartOption>(() => ({
  title: props.title,
  legend: props.legend,
  grid: props.grid,
  tooltip: { trigger: 'item', ...props.tooltip },
  color: props.color,
  xAxis: props.xAxis,
  yAxis: props.yAxis,
  series: (props.series ?? []).map((s) => ({
    symbolSize: props.symbolSize,
    ...s,
    type: 'scatter' as const,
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

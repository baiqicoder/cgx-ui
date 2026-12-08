<script setup lang="ts">
/* 仪表盘：单个读数 + 进度环 + 指针
 * 数据就一项，data 里给 [{ name, value }] 即可。
 */
import { computed } from 'vue'
import CgxChart from './Chart.vue'
import type { ChartGaugeDataItem, ChartGaugeSeries, ChartHit, ChartOption } from './types'

defineOptions({ name: 'CgxGaugeChart', inheritAttrs: false })

type GaugeSeriesInput = Omit<ChartGaugeSeries, 'type'>

const props = withDefaults(
  defineProps<{
    /** 读数 */
    data: ChartGaugeDataItem[]
    /** 量程下限 */
    min?: number
    max?: number
    /** 起始角（度，ECharts 语义） */
    startAngle?: number
    endAngle?: number
    /** 刻度段数 */
    splitNumber?: number
    title?: ChartOption['title']
    tooltip?: ChartOption['tooltip']
    color?: string[]
    height?: number | string
    animation?: boolean
    animationDuration?: number
    showTooltip?: boolean
    /** 进度环，默认开 */
    progress?: boolean
    /** 环宽 */
    ringWidth?: number
    /** 指针，默认开 */
    pointer?: boolean
    /** 刻度线，默认开 */
    axisTick?: boolean
    /** 刻度文字，默认开 */
    axisLabel?: boolean
    /** 中央数值字号 */
    fontSize?: number
    /** 数值格式，{value} 会被替换 */
    formatter?: string
    /** 系列名 */
    seriesName?: string
  }>(),
  {
    min: 0,
    max: 100,
    startAngle: 225,
    endAngle: -45,
    splitNumber: 5,
    height: 300,
    animation: true,
    animationDuration: 640,
    showTooltip: true,
    progress: true,
    pointer: true,
    axisTick: true,
    axisLabel: true,
  },
)

const emit = defineEmits<{ (e: 'item-click', hit: ChartHit): void }>()

const merged = computed<ChartOption>(() => ({
  title: props.title,
  tooltip: { trigger: 'item', ...props.tooltip },
  color: props.color,
  series: [
    {
      type: 'gauge',
      name: props.seriesName,
      data: props.data ?? [],
      min: props.min,
      max: props.max,
      startAngle: props.startAngle,
      endAngle: props.endAngle,
      splitNumber: props.splitNumber,
      progress: props.progress,
      axisLine: props.ringWidth ? { width: props.ringWidth } : undefined,
      pointer: { show: props.pointer },
      axisTick: { show: props.axisTick },
      axisLabel: { show: props.axisLabel },
      detail: { fontSize: props.fontSize, formatter: props.formatter },
    } as ChartGaugeSeries,
  ],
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
    :legend-clickable="false"
    @item-click="emit('item-click', $event)"
  />
</template>

<script setup lang="ts">
/* 漏斗图：转化率分析
 * data 给 [{ name, value }]，默认按数值从大到小排。
 */
import { computed } from 'vue'
import CgxChart from './Chart.vue'
import type { ChartFunnelDataItem, ChartFunnelSeries, ChartHit, ChartOption } from './types'

defineOptions({ name: 'CgxFunnelChart', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    data: ChartFunnelDataItem[]
    /** 排序方式，默认大到小 */
    sort?: 'descending' | 'ascending' | 'none'
    /** 层间距（px） */
    gap?: number
    /** 最窄处占最宽处的比例 */
    minSize?: string
    /** 最宽处占可用宽度的比例 */
    maxSize?: string
    /** 标签位置 */
    labelPosition?: 'inside' | 'right' | 'left'
    /** 标签格式，{b} 名字 / {c} 数值 / {d} 占比 */
    labelFormatter?: string
    title?: ChartOption['title']
    legend?: ChartOption['legend']
    tooltip?: ChartOption['tooltip']
    color?: string[]
    height?: number | string
    animation?: boolean
    animationDuration?: number
    showTooltip?: boolean
    legendClickable?: boolean
    seriesName?: string
  }>(),
  {
    sort: 'descending',
    gap: 2,
    minSize: '22%',
    maxSize: '100%',
    labelPosition: 'inside',
    height: 300,
    animation: true,
    animationDuration: 640,
    showTooltip: true,
    legendClickable: true,
  },
)

const emit = defineEmits<{ (e: 'item-click', hit: ChartHit): void }>()

const merged = computed<ChartOption>(() => ({
  title: props.title,
  legend: props.legend,
  tooltip: { trigger: 'item', ...props.tooltip },
  color: props.color,
  series: [
    {
      type: 'funnel',
      name: props.seriesName,
      data: props.data ?? [],
      sort: props.sort,
      gap: props.gap,
      minSize: props.minSize,
      maxSize: props.maxSize,
      label: {
        position: props.labelPosition,
        formatter: props.labelFormatter,
      },
    } as ChartFunnelSeries,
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
    :legend-clickable="legendClickable"
    @item-click="emit('item-click', $event)"
  />
</template>

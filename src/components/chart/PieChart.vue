<script setup lang="ts">
/* 饼图 / 环形图：CgxChart 的薄封装，series.type 固定为 pie
 * 数据结构就是 ECharts 的 [{ name, value }]，donut 打开即为环形。
 */
import { computed } from 'vue'
import CgxChart from './Chart.vue'
import type { ChartHit, ChartOption, ChartPieSeries } from './types'

defineOptions({ name: 'CgxPieChart', inheritAttrs: false })

type PieSeriesInput = Omit<ChartPieSeries, 'type'> & { type?: 'pie' }

const props = withDefaults(
  defineProps<{
    series: PieSeriesInput[]
    title?: ChartOption['title']
    legend?: ChartOption['legend']
    tooltip?: ChartOption['tooltip']
    color?: string[]
    height?: number | string
    animation?: boolean
    animationDuration?: number
    showTooltip?: boolean
    legendClickable?: boolean
    /** 环形图，默认开 */
    donut?: boolean
    /** 内径（donut 时生效） */
    innerRadius?: string
    /** 外径 */
    outerRadius?: string
    /** 南丁格尔玫瑰图 */
    roseType?: 'radius' | 'area' | false
    /** 显示标签，默认开 */
    showLabel?: boolean
  }>(),
  {
    height: 300,
    animation: true,
    animationDuration: 640,
    showTooltip: true,
    legendClickable: true,
    donut: true,
    innerRadius: '58%',
    outerRadius: '100%',
    showLabel: true,
  },
)

const emit = defineEmits<{ (e: 'item-click', hit: ChartHit): void }>()

const merged = computed<ChartOption>(() => ({
  title: props.title,
  legend: props.legend,
  tooltip: props.tooltip,
  color: props.color,
  series: (props.series ?? []).map((s) => ({
    radius: (props.donut
      ? [props.innerRadius, props.outerRadius]
      : props.outerRadius) as ChartPieSeries['radius'],
    roseType: props.roseType,
    label: { show: props.showLabel },
    ...s,
    type: 'pie' as const,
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

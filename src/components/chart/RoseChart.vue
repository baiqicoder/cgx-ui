<script setup lang="ts">
/* 玫瑰图：南丁格尔玫瑰，扇区半径随数值变化
 * 本质是 PieChart 配 roseType: 'radius'，单独拆出来省得每次记参数。
 */
import { computed } from 'vue'
import CgxChart from './Chart.vue'
import type { ChartHit, ChartOption, ChartPieSeries } from './types'

defineOptions({ name: 'CgxRoseChart', inheritAttrs: false })

type RoseSeriesInput = Omit<ChartPieSeries, 'type' | 'roseType'> & { type?: 'pie' }

const props = withDefaults(
  defineProps<{
    series: RoseSeriesInput[]
    title?: ChartOption['title']
    legend?: ChartOption['legend']
    tooltip?: ChartOption['tooltip']
    color?: string[]
    height?: number | string
    animation?: boolean
    animationDuration?: number
    showTooltip?: boolean
    legendClickable?: boolean
    /** radius 半径随值变化 / area 面积随值变化 */
    roseType?: 'radius' | 'area'
    /** 环形内径 */
    innerRadius?: string
    /** 外径 */
    outerRadius?: string
    /** 显示标签，默认开 */
    showLabel?: boolean
  }>(),
  {
    height: 300,
    animation: true,
    animationDuration: 640,
    showTooltip: true,
    legendClickable: true,
    roseType: 'radius',
    innerRadius: '22%',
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
    radius: [props.innerRadius, props.outerRadius] as ChartPieSeries['radius'],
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

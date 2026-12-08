<script setup lang="ts">
/* 雷达图：多维度对比
 * indicator 定义维度，series.data[].value 按 indicator 顺序给数值。
 */
import { computed } from 'vue'
import CgxChart from './Chart.vue'
import type { ChartHit, ChartOption, ChartRadar, ChartRadarSeries } from './types'

defineOptions({ name: 'CgxRadarChart', inheritAttrs: false })

type RadarSeriesInput = Omit<ChartRadarSeries, 'type'> & { type?: 'radar' }

const props = withDefaults(
  defineProps<{
    /** 各维度定义 */
    indicator: ChartRadar['indicator']
    series: RadarSeriesInput[]
    title?: ChartOption['title']
    legend?: ChartOption['legend']
    tooltip?: ChartOption['tooltip']
    color?: string[]
    height?: number | string
    animation?: boolean
    animationDuration?: number
    showTooltip?: boolean
    legendClickable?: boolean
    /** 外框形状 */
    shape?: 'polygon' | 'circle'
    /** 网格圈数 */
    splitNumber?: number
    /** 轴名颜色 */
    axisNameColor?: string
    /** 是否填充，默认开 */
    area?: boolean
  }>(),
  {
    height: 300,
    animation: true,
    animationDuration: 640,
    showTooltip: true,
    legendClickable: true,
    shape: 'polygon',
    splitNumber: 4,
    area: true,
  },
)

const emit = defineEmits<{ (e: 'item-click', hit: ChartHit): void }>()

const merged = computed<ChartOption>(() => ({
  title: props.title,
  legend: props.legend,
  tooltip: { trigger: 'item', ...props.tooltip },
  color: props.color,
  radar: {
    indicator: props.indicator ?? [],
    shape: props.shape,
    splitNumber: props.splitNumber,
    splitArea: { show: true },
    axisName: props.axisNameColor ? { color: props.axisNameColor } : undefined,
  },
  series: (props.series ?? []).map((s) => ({
    areaStyle: props.area ? {} : null,
    ...s,
    type: 'radar' as const,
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

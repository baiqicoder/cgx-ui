<script setup lang="ts">
/* 图表容器：只负责画布生命周期、动画、tooltip 与图例交互
 * 画什么由 render.ts 决定，它吃 option 吐几何，这边拿几何做命中检测。
 */
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { addUnit } from '../../utils'
import { hitTest, renderChart, type RenderResult } from './render'
import { setChartLabels } from './labels'
import { readTheme, type ChartTheme } from './theme'
import type { ChartFunnelSeries, ChartHit, ChartOption, ChartPieSeries } from './types'

defineOptions({ name: 'CgxChart' })

const props = withDefaults(
  defineProps<{
    /** ECharts 结构的配置 */
    option: ChartOption
    /** 画布高度 */
    height?: number | string
    /** 入场动画 */
    animation?: boolean
    /** 入场动画时长（ms） */
    animationDuration?: number
    /** 鼠标悬浮提示（提示框内容配置在 option.tooltip） */
    showTooltip?: boolean
    /** 点击图例切换系列显隐 */
    legendClickable?: boolean
  }>(),
  {
    height: 300,
    animation: true,
    animationDuration: 640,
    showTooltip: true,
    legendClickable: true,
  },
)

const emit = defineEmits<{
  (e: 'item-click', hit: ChartHit): void
}>()

const { b, e, is, join } = useNamespace('chart')
const { locale } = useLocale()

const rootRef = ref<HTMLElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)

const size = ref({ w: 0, h: 0 })
const hit = shallowRef<ChartHit | null>(null)
const pointer = ref({ x: 0, y: 0 })
const empty = ref(false)
const overLegend = ref(false)
const hidden = shallowRef<Set<number>>(new Set())
/** 饼图：被图例关掉的数据项（系列维度不适用） */
const hiddenItems = shallowRef<Set<number>>(new Set())

let theme: ChartTheme = readTheme()
let geometry: RenderResult | null = null
let progress = 1
let rafId = 0
let ro: ResizeObserver | null = null
let mo: MutationObserver | null = null

const reduceMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------------- 绘制 ---------------- */

const draw = () => {
  const canvas = canvasRef.value
  const ctx = canvas?.getContext('2d')
  const { w, h } = size.value
  if (!canvas || !ctx || w <= 0 || h <= 0) return

  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  const pw = Math.round(w * dpr)
  const ph = Math.round(h * dpr)
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw
    canvas.height = ph
  }
  // 每次重绘重置变换，避免 scale 叠加
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  geometry = renderChart(ctx, props.option, {
    width: w,
    height: h,
    progress,
    theme,
    hidden: hidden.value,
    hiddenItems: hiddenItems.value,
  })
  empty.value = geometry === null
}

/** 语言变了：把内置文案写给 render.ts / scale.ts，然后重绘 */
watch(
  () => locale.value,
  (L) => {
    setChartLabels({
      series: L.chartSeries,
      current: L.chartCurrent,
      value: L.chartValue,
      units: L.chartUnits,
    })
    draw()
  },
  { immediate: true },
)

const measure = () => {
  const el = rootRef.value
  if (!el) return
  size.value = { w: el.clientWidth, h: el.clientHeight }
  draw()
}

/* ---------------- 入场动画 ---------------- */

const stopAnimation = () => {
  if (rafId) cancelAnimationFrame(rafId)
  rafId = 0
}

const play = () => {
  stopAnimation()
  if (!props.animation || reduceMotion()) {
    progress = 1
    draw()
    return
  }
  const duration = Math.max(0, props.animationDuration)
  const start = performance.now()
  progress = 0
  const tick = (now: number) => {
    const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration)
    // 先快后慢，收尾不拖沓
    progress = 1 - Math.pow(1 - t, 3)
    draw()
    if (t < 1) rafId = requestAnimationFrame(tick)
    else rafId = 0
  }
  rafId = requestAnimationFrame(tick)
}

/* ---------------- 交互 ---------------- */

const localPoint = (event: MouseEvent) => {
  const el = rootRef.value
  if (!el) return { x: 0, y: 0 }
  const rect = el.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

const findLegend = (x: number, y: number) =>
  geometry?.legendItems.find(
    (item) => x >= item.x && x <= item.x + item.w && y >= item.y && y <= item.y + item.h,
  ) ?? null

const onMove = (event: MouseEvent) => {
  const { x, y } = localPoint(event)
  pointer.value = { x, y }
  overLegend.value = !!findLegend(x, y)
  if (!props.showTooltip || !geometry) {
    hit.value = null
    return
  }
  hit.value = hitTest(geometry, props.option, x, y, hidden.value)
}

const onLeave = () => {
  hit.value = null
  overLegend.value = false
}

const toggleLegend = (index: number) => {
  // 饼图 / 漏斗图的图例项是数据项，其余是系列
  const byItem = (geometry?.legendKind ?? 'series') === 'item'
  const target = byItem ? hiddenItems : hidden
  const total = byItem
    ? ((
        (props.option.series ?? []).find((s) => s.type === 'pie' || s.type === 'funnel') as
          | ChartPieSeries
          | ChartFunnelSeries
          | undefined
      )?.data?.length ?? 0)
    : (props.option.series ?? []).length

  const next = new Set(target.value)
  if (next.has(index)) next.delete(index)
  else next.add(index)
  // 全关掉就没东西可画了，至少留一项
  if (next.size >= total) return
  target.value = next
  hit.value = null
  draw()
}

const onClick = (event: MouseEvent) => {
  const { x, y } = localPoint(event)
  const legend = findLegend(x, y)
  if (legend && props.legendClickable) {
    toggleLegend(legend.index)
    return
  }
  if (hit.value) emit('item-click', hit.value)
}

/* ---------------- tooltip 定位 ---------------- */

const tooltipStyle = computed(() => {
  const { w } = size.value
  const box = 190
  const x = Math.min(Math.max(pointer.value.x + 14, 4), Math.max(4, w - box))
  const y = Math.max(pointer.value.y - 10, 4)
  return { transform: `translate(${x}px, ${y}px)` }
})

const rootStyle = computed(() => ({ height: addUnit(props.height) }))

const classes = computed(() =>
  join(b(), is('empty', empty.value), is('over-legend', overLegend.value)),
)

/* ---------------- 生命周期 ---------------- */

onMounted(() => {
  theme = readTheme(rootRef.value)
  measure()
  play()

  if (typeof ResizeObserver !== 'undefined' && rootRef.value) {
    ro = new ResizeObserver(() => {
      const el = rootRef.value
      if (!el) return
      const w = el.clientWidth
      const h = el.clientHeight
      if (w === size.value.w && h === size.value.h) return
      size.value = { w, h }
      draw()
    })
    ro.observe(rootRef.value)
  }

  // 主题切换时颜色要跟着变
  if (typeof MutationObserver !== 'undefined') {
    mo = new MutationObserver(() => {
      theme = readTheme(rootRef.value)
      draw()
    })
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-cgx-theme', 'class', 'style'],
    })
  }
})

onBeforeUnmount(() => {
  stopAnimation()
  ro?.disconnect()
  ro = null
  mo?.disconnect()
  mo = null
})

watch(
  () => props.option,
  (next, prev) => {
    hit.value = null
    // 系列数量变了，旧的下标可能越界，图例状态重来
    if ((next.series ?? []).length !== (prev?.series ?? []).length) {
      hidden.value = new Set()
    }
    play()
  },
  { deep: true },
)

watch(
  () => props.height,
  () => measure(),
)

/* ---------------- 对外方法 ---------------- */

const toDataURL = (type = 'image/png', quality?: number) =>
  canvasRef.value?.toDataURL(type, quality) ?? ''

defineExpose({
  canvas: canvasRef,
  /** 立刻重绘一次 */
  render: draw,
  /** 重新测量尺寸并重绘 */
  resize: measure,
  /** 导出图片 */
  toDataURL,
  /** 重播入场动画 */
  replay: play,
})
</script>

<template>
  <div
    ref="rootRef"
    :class="classes"
    :style="rootStyle"
    @mousemove="onMove"
    @mouseleave="onLeave"
    @click="onClick"
  >
    <canvas ref="canvasRef" :class="e('canvas')" />

    <div v-if="hit && props.showTooltip" :class="e('tooltip')" :style="tooltipStyle">
      <div :class="e('tooltip-title')">{{ hit.title }}</div>
      <div v-for="(row, i) in hit.rows" :key="i" :class="e('tooltip-row')">
        <i :class="e('dot')" :style="{ background: row.color }" />
        <span :class="e('tooltip-name')">{{ row.name }}</span>
        <span :class="e('tooltip-value')">{{ row.value }}</span>
      </div>
    </div>

    <div v-if="empty" :class="e('empty')">{{ locale.empty }}</div>
  </div>
</template>

<style>
.cgx-chart {
  position: relative;
  width: 100%;
  min-height: 80px;
}

.cgx-chart__canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.cgx-chart.cgx-is-over-legend {
  cursor: pointer;
}

/* tooltip 用 transform 定位，跟手不卡 */
.cgx-chart__tooltip {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 3;
  min-width: 92px;
  max-width: 190px;
  padding: 8px 10px;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  background: var(--cgx-color-surface);
  box-shadow: var(--cgx-shadow-md);
  pointer-events: none;
  will-change: transform;
  animation: cgx-chart-tip-in 0.12s var(--cgx-ease-out) both;
}

.cgx-chart__tooltip-title {
  margin-bottom: 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--cgx-color-text);
}

.cgx-chart__tooltip-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--cgx-color-text-2);
}

.cgx-chart__tooltip-row + .cgx-chart__tooltip-row {
  margin-top: 1px;
}

.cgx-chart__dot {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.cgx-chart__tooltip-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-chart__tooltip-value {
  flex: none;
  font-family: var(--cgx-font-mono);
  font-size: 11.5px;
  color: var(--cgx-color-text);
}

.cgx-chart__empty {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 12px;
  color: var(--cgx-color-text-3);
  pointer-events: none;
}

@keyframes cgx-chart-tip-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>

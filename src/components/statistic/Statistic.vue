<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxStatistic' })

const props = withDefaults(
  defineProps<{
    /** 数值 */
    value?: number | string
    title?: string
    /** 小数位数 */
    precision?: number
    /** 千分位 */
    separator?: boolean
    prefix?: string
    suffix?: string
    /** 数值滚动动画 */
    countUp?: boolean
    /** 动画时长（ms） */
    duration?: number
    /** 数值颜色 */
    color?: string
    /** 尺寸 */
    size?: 'sm' | 'md' | 'lg'
    /** 数字字体用等宽 */
    mono?: boolean
  }>(),
  { value: 0, separator: false, countUp: true, duration: 900, size: 'md' },
)

const { b, e, m, join } = useNamespace('statistic')

const display = ref(0)
let raf = 0

const numeric = computed(() => {
  const n = typeof props.value === 'number' ? props.value : Number(props.value)
  return Number.isNaN(n) ? 0 : n
})

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

const animate = (from: number, to: number) => {
  if (typeof requestAnimationFrame === 'undefined') {
    display.value = to
    return
  }
  cancelAnimationFrame(raf)
  const start = performance.now()
  const step = (now: number) => {
    const t = Math.min((now - start) / props.duration, 1)
    display.value = from + (to - from) * easeOutCubic(t)
    if (t < 1) raf = requestAnimationFrame(step)
    else display.value = to
  }
  raf = requestAnimationFrame(step)
}

watch(
  numeric,
  (to, from) => {
    if (!props.countUp) {
      display.value = to
      return
    }
    animate(from ?? 0, to)
  },
  { immediate: true },
)

onBeforeUnmount(() => cancelAnimationFrame(raf))

/** 格式化：精度 + 千分位 */
const formatted = computed(() => {
  const p = props.precision
  let text = p !== undefined ? display.value.toFixed(p) : String(Math.round(display.value * 100) / 100)
  if (props.separator) {
    const [int, dec] = text.split('.')
    text = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (dec ? `.${dec}` : '')
  }
  return text
})

const valueStyle = computed(() => ({
  color: props.color,
  fontSize: props.size === 'lg' ? '32px' : props.size === 'sm' ? '20px' : '26px',
}))

const classes = computed(() => join(b(), m(props.size), props.mono ? `${b()}--mono` : ''))
</script>

<template>
  <div :class="classes">
    <div v-if="title || $slots.title" :class="e('title')">
      <slot name="title">{{ title }}</slot>
    </div>
    <div :class="e('value')" :style="valueStyle">
      <span v-if="prefix || $slots.prefix" :class="e('prefix')">
        <slot name="prefix">{{ prefix }}</slot>
      </span>
      <span :class="e('number')">{{ formatted }}</span>
      <span v-if="suffix || $slots.suffix" :class="e('suffix')">
        <slot name="suffix">{{ suffix }}</slot>
      </span>
    </div>
    <div v-if="$slots.default" :class="e('extra')">
      <slot />
    </div>
  </div>
</template>

<style>
.cgx-statistic {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-family: var(--cgx-font-body);
}

.cgx-statistic__title {
  font-size: var(--cgx-font-size-xs);
  letter-spacing: 0.08em;
  color: var(--cgx-color-text-3);
}

.cgx-statistic__value {
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-family: var(--cgx-font-display);
  font-weight: 600;
  line-height: 1.15;
  color: var(--cgx-color-text);
  font-variant-numeric: tabular-nums;
}

.cgx-statistic--mono .cgx-statistic__value {
  font-family: var(--cgx-font-mono);
  font-weight: 500;
}

.cgx-statistic__number {
  letter-spacing: 0.01em;
}

.cgx-statistic__prefix,
.cgx-statistic__suffix {
  font-size: 0.6em;
  color: var(--cgx-color-text-3);
  font-weight: 500;
}

.cgx-statistic__extra {
  margin-top: 2px;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}
</style>

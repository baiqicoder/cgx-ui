<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { clamp } from '../../utils'
import type { SliderValue } from './types'

defineOptions({ name: 'CgxSlider' })

const props = withDefaults(
  defineProps<{
    modelValue?: SliderValue
    min?: number
    max?: number
    step?: number
    disabled?: boolean
    /** 竖向滑块（需配合 height） */
    vertical?: boolean
    height?: number | string
    /** 显示气泡提示 */
    showTooltip?: boolean
    /** 自定义提示文字 */
    formatTooltip?: (value: number) => string
    /** 刻度标记：{ [value]: label } */
    marks?: Record<string, string>
    /** 显示步进点 */
    showStops?: boolean
    /** 是否双滑块 */
    range?: boolean
  }>(),
  {
    modelValue: 0,
    min: 0,
    max: 100,
    step: 1,
    showTooltip: true,
    height: 200,
    range: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: SliderValue): void
  (e: 'change', value: SliderValue): void
}>()

const { b, e, m, is, join } = useNamespace('slider')

const trackRef = ref<HTMLElement | null>(null)
const dragging = ref<0 | 1 | null>(null)
const hoverIndex = ref<0 | 1 | null>(null)

/** 统一成数组，方便双滑块逻辑 */
const values = computed<[number, number]>(() =>
  Array.isArray(props.modelValue)
    ? [props.modelValue[0], props.modelValue[1]]
    : [Number(props.modelValue) || 0, 0],
)

const percentOf = (v: number) =>
  props.max === props.min ? 0 : ((v - props.min) / (props.max - props.min)) * 100

const p0 = computed(() => percentOf(values.value[0]))
const p1 = computed(() => percentOf(values.value[1]))

/** 激活区间（双滑块时是中间段） */
const activeStyle = computed(() => {
  if (!props.range) {
    return props.vertical
      ? { bottom: '0%', height: `${p0.value}%` }
      : { left: '0%', width: `${p0.value}%` }
  }
  const a = Math.min(p0.value, p1.value)
  const c = Math.max(p0.value, p1.value)
  return props.vertical
    ? { bottom: `${a}%`, height: `${c - a}%` }
    : { left: `${a}%`, width: `${c - a}%` }
})

const handleStyle = (index: 0 | 1) => {
  const p = index === 0 ? p0.value : p1.value
  return props.vertical ? { bottom: `${p}%` } : { left: `${p}%` }
}

const snap = (raw: number) => {
  const steps = Math.round((raw - props.min) / props.step)
  const v = props.min + steps * props.step
  // 消除浮点误差
  const precision = (String(props.step).split('.')[1] ?? '').length
  return clamp(Number(v.toFixed(precision)), props.min, props.max)
}

const setValue = (index: 0 | 1, next: number) => {
  if (!props.range) {
    emit('update:modelValue', next)
    return
  }
  const pair: [number, number] = [...values.value]
  pair[index] = next
  // 不允许交叉
  if (index === 0 && next > pair[1]) pair[1] = next
  if (index === 1 && next < pair[0]) pair[0] = next
  emit('update:modelValue', pair)
}

const valueFromEvent = (event: PointerEvent | MouseEvent): number => {
  const el = trackRef.value
  if (!el) return props.min
  const rect = el.getBoundingClientRect()
  const ratio = props.vertical
    ? 1 - (event.clientY - rect.top) / rect.height
    : (event.clientX - rect.left) / rect.width
  return snap(props.min + clamp(ratio, 0, 1) * (props.max - props.min))
}

const pickNearest = (v: number): 0 | 1 => {
  if (!props.range) return 0
  return Math.abs(v - values.value[0]) <= Math.abs(v - values.value[1]) ? 0 : 1
}

const onPointerDown = (event: PointerEvent) => {
  if (props.disabled) return
  event.preventDefault()
  const v = valueFromEvent(event)
  const idx = pickNearest(v)
  dragging.value = idx
  setValue(idx, v)
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
}

const onPointerMove = (event: PointerEvent) => {
  if (dragging.value === null) return
  setValue(dragging.value, valueFromEvent(event))
}

const onPointerUp = () => {
  if (dragging.value !== null) emit('change', props.modelValue ?? 0)
  dragging.value = null
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
}

/** 直接在把手上按下：锁定该把手再拖 */
const onHandleDown = (event: PointerEvent, index: 0 | 1) => {
  if (props.disabled) return
  event.preventDefault()
  dragging.value = index
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
}

onBeforeUnmount(onPointerUp)

const onKeydown = (event: KeyboardEvent, index: 0 | 1) => {
  if (props.disabled) return
  const cur = values.value[index]
  let next: number | null = null
  const big = props.step * 10
  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = cur + props.step
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = cur - props.step
  else if (event.key === 'PageUp') next = cur + big
  else if (event.key === 'PageDown') next = cur - big
  else if (event.key === 'Home') next = props.min
  else if (event.key === 'End') next = props.max
  if (next === null) return
  event.preventDefault()
  setValue(index, clamp(next, props.min, props.max))
  emit('change', props.modelValue ?? 0)
}

const label = (v: number) => (props.formatTooltip ? props.formatTooltip(v) : String(v))

const markList = computed(() =>
  Object.entries(props.marks ?? {}).map(([k, text]) => ({
    value: Number(k),
    text,
    percent: percentOf(Number(k)),
  })),
)

const stops = computed(() => {
  if (!props.showStops) return []
  const count = Math.floor((props.max - props.min) / props.step)
  if (count > 100) return []
  return Array.from({ length: Math.max(count - 1, 0) }, (_, i) => percentOf(props.min + (i + 1) * props.step))
})

const style = computed(() => (props.vertical ? { height: typeof props.height === 'number' ? `${props.height}px` : props.height } : {}))

const classes = computed(() =>
  join(b(), is('vertical', props.vertical), is('disabled', props.disabled), is('range', props.range)),
)
</script>

<template>
  <div :class="classes" :style="style">
    <div
      ref="trackRef"
      :class="e('track')"
      role="slider"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="values[0]"
      :aria-disabled="disabled || undefined"
      :tabindex="disabled ? -1 : 0"
      @pointerdown="onPointerDown"
      @keydown="onKeydown($event, 0)"
    >
      <div :class="e('rail')" />
      <div :class="e('active')" :style="activeStyle" />

      <span
        v-for="(stop, i) in stops"
        :key="`stop-${i}`"
        :class="e('stop')"
        :style="vertical ? { bottom: `${stop}%` } : { left: `${stop}%` }"
      />

      <span
        v-for="index in range ? ([0, 1] as const) : ([0] as const)"
        :key="index"
        :class="join(e('handle'), is('dragging', dragging === index))"
        :style="handleStyle(index)"
        :tabindex="disabled ? -1 : 0"
        @pointerdown.stop="onHandleDown($event, index)"
        @keydown.stop="onKeydown($event, index)"
        @pointerenter="hoverIndex = index"
        @pointerleave="hoverIndex = null"
      >
        <span
          v-if="showTooltip && (dragging === index || hoverIndex === index)"
          :class="e('tooltip')"
        >
          {{ label(values[index]) }}
        </span>
      </span>
    </div>

    <div v-if="markList.length" :class="e('marks')">
      <span
        v-for="mark in markList"
        :key="mark.value"
        :class="e('mark')"
        :style="vertical ? { bottom: `${mark.percent}%` } : { left: `${mark.percent}%` }"
      >
        {{ mark.text }}
      </span>
    </div>
  </div>
</template>

<style>
.cgx-slider {
  --cgx-slider-rail: var(--cgx-color-surface-active);
  --cgx-slider-active: var(--cgx-color-primary);

  position: relative;
  width: 100%;
  padding: 10px 0;
  font-family: var(--cgx-font-body);
}

.cgx-slider.cgx-is-vertical {
  width: auto;
  height: 200px;
  padding: 0 10px;
  display: inline-block;
}

.cgx-slider__track {
  position: relative;
  height: 4px;
  border-radius: var(--cgx-radius-full);
  cursor: pointer;
  outline: none;
  touch-action: none;
}

.cgx-slider.cgx-is-vertical .cgx-slider__track {
  width: 4px;
  height: 100%;
  margin: 0 auto;
}

.cgx-slider__rail,
.cgx-slider__active {
  position: absolute;
  border-radius: var(--cgx-radius-full);
}

.cgx-slider__rail {
  inset: 0;
  background: var(--cgx-slider-rail);
}

.cgx-slider__active {
  background: var(--cgx-slider-active);
  transition: left var(--cgx-duration-fast) var(--cgx-ease),
    width var(--cgx-duration-fast) var(--cgx-ease),
    bottom var(--cgx-duration-fast) var(--cgx-ease),
    height var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-slider__stop {
  position: absolute;
  width: 4px;
  height: 4px;
  margin-left: -2px;
  margin-bottom: -2px;
  background: var(--cgx-color-surface);
  border-radius: 50%;
  transform: translateY(-50%);
  pointer-events: none;
}

.cgx-slider.cgx-is-vertical .cgx-slider__stop {
  margin-left: -2px;
  margin-bottom: 0;
  transform: translate(-50%, 50%);
  left: 50%;
}

.cgx-slider__handle {
  position: absolute;
  top: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  margin-left: -8px;
  background: var(--cgx-color-surface);
  border: 2px solid var(--cgx-slider-active);
  border-radius: 50%;
  box-shadow: var(--cgx-shadow-xs);
  transform: translateY(-50%);
  cursor: grab;
  transition: transform var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
  z-index: 2;
}

.cgx-slider.cgx-is-vertical .cgx-slider__handle {
  top: auto;
  left: 50%;
  margin-left: 0;
  transform: translate(-50%, 50%);
}

.cgx-slider__handle:hover,
.cgx-slider__handle.cgx-is-dragging {
  transform: translateY(-50%) scale(1.18);
  box-shadow: 0 0 0 5px var(--cgx-color-primary-soft);
}

.cgx-slider.cgx-is-vertical .cgx-slider__handle:hover,
.cgx-slider.cgx-is-vertical .cgx-slider__handle.cgx-is-dragging {
  transform: translate(-50%, 50%) scale(1.18);
}

.cgx-slider__handle:focus-visible {
  outline: none;
  box-shadow: 0 0 0 5px var(--cgx-color-primary-soft);
}

.cgx-slider.cgx-is-disabled .cgx-slider__track,
.cgx-slider.cgx-is-disabled .cgx-slider__handle {
  cursor: not-allowed;
}

.cgx-slider.cgx-is-disabled {
  opacity: 0.55;
}

.cgx-slider__tooltip {
  position: absolute;
  bottom: calc(100% + 8px);
  padding: 3px 7px;
  font-family: var(--cgx-font-mono);
  font-size: 11px;
  line-height: 1.4;
  color: var(--cgx-color-text-inverse);
  background: color-mix(in srgb, var(--cgx-color-text) 94%, black);
  border-radius: var(--cgx-radius-sm);
  white-space: nowrap;
  pointer-events: none;
}

.cgx-slider.cgx-is-vertical .cgx-slider__tooltip {
  bottom: auto;
  left: calc(100% + 8px);
  top: 50%;
  transform: translateY(-50%);
}

.cgx-slider__marks {
  position: relative;
  height: 20px;
  margin-top: 6px;
}

.cgx-slider__mark {
  position: absolute;
  font-size: 11px;
  color: var(--cgx-color-text-3);
  transform: translateX(-50%);
  white-space: nowrap;
}

.cgx-slider.cgx-is-vertical .cgx-slider__marks {
  position: absolute;
  inset: 0;
  height: auto;
  margin: 0;
}

.cgx-slider.cgx-is-vertical .cgx-slider__mark {
  left: calc(100% + 6px);
  transform: translateY(50%);
}
</style>

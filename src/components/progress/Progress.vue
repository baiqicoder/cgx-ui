<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit, clamp } from '../../utils'

defineOptions({ name: 'CgxProgress' })

const props = withDefaults(
  defineProps<{
    /** 0-100 */
    percentage?: number
    type?: 'line' | 'circle'
    status?: 'normal' | 'success' | 'warning' | 'error' | 'danger' | 'info'
    /** 线宽 */
    strokeWidth?: number
    /** 线型 */
    variant?: 'solid' | 'dashed' | 'gradient'
    /** 显示文字 */
    showText?: boolean
    /** 自定义文字 */
    text?: string
    /** 不确定进度（流动条纹） */
    indeterminate?: boolean
    size?: number
    /** 圆环缺口角度（0-360） */
    gap?: number
    color?: string
    /** 斜向条纹 */
    striped?: boolean
    /** 条纹滚动动画（需同时 striped） */
    animated?: boolean
  }>(),
  { percentage: 0, type: 'line', status: 'normal', strokeWidth: 8, variant: 'solid', showText: true },
)

const { b, e, m, is, join, cssVars } = useNamespace('progress')

const safePercent = computed(() => clamp(Number(props.percentage) || 0, 0, 100))

const classes = computed(() =>
  join(
    b(),
    m(props.type),
    m(`status-${props.status === 'danger' ? 'error' : props.status}`),
    m(props.variant),
    is('indeterminate', props.indeterminate),
    is('striped', props.striped),
    is('animated', props.striped && props.animated),
  ),
)

const lineStyle = computed(() => ({
  height: `${props.strokeWidth}px`,
  borderRadius: `${Math.max(props.strokeWidth / 2, 2)}px`,
}))

const barStyle = computed(() => ({
  width: `${safePercent.value}%`,
  borderRadius: `${Math.max(props.strokeWidth / 2, 2)}px`,
}))

const circleSize = computed(() => props.size ?? 96)
const radius = computed(() => {
  const r = (circleSize.value - props.strokeWidth) / 2
  return Math.max(r, 1)
})
const circumference = computed(() => 2 * Math.PI * radius.value)
const dashOffset = computed(
  () => circumference.value * (1 - safePercent.value / 100),
)
const circleStyle = computed(() =>
  cssVars({
    size: addUnit(circleSize.value),
  }),
)

const displayText = computed(() => props.text ?? `${Math.round(safePercent.value)}%`)
</script>

<template>
  <div :class="classes" :style="circleStyle" role="progressbar" :aria-valuenow="safePercent" aria-valuemin="0" aria-valuemax="100">
    <template v-if="type === 'line'">
      <div :class="e('track')" :style="lineStyle">
        <div :class="e('bar')" :style="barStyle" />
      </div>
      <span v-if="showText && !$slots.text" :class="e('text')">{{ displayText }}</span>
      <slot v-else-if="showText" name="text" />
    </template>

    <template v-else>
      <div :class="e('circle')">
        <svg :width="circleSize" :height="circleSize" :viewBox="`0 0 ${circleSize} ${circleSize}`">
          <circle
            :class="e('circle-track')"
            :cx="circleSize / 2"
            :cy="circleSize / 2"
            :r="radius"
            fill="none"
            :stroke-width="strokeWidth"
          />
          <circle
            :class="e('circle-bar')"
            :cx="circleSize / 2"
            :cy="circleSize / 2"
            :r="radius"
            fill="none"
            :stroke-width="strokeWidth"
            stroke-linecap="round"
            :stroke-dasharray="circumference"
            :stroke-dashoffset="dashOffset"
            :transform="`rotate(-90 ${circleSize / 2} ${circleSize / 2})`"
          />
        </svg>
        <div :class="e('circle-text')">
          <slot name="text">
            <template v-if="showText">{{ displayText }}</template>
          </slot>
        </div>
      </div>
    </template>
  </div>
</template>

<style>
.cgx-progress {
  --cgx-progress-color: var(--cgx-color-primary);
  --cgx-progress-track: var(--cgx-color-surface-active);
  --cgx-progress-size: 96px;
}

.cgx-progress--status-success {
  --cgx-progress-color: var(--cgx-color-success);
}
.cgx-progress--status-warning {
  --cgx-progress-color: var(--cgx-color-warning);
}
.cgx-progress--status-error {
  --cgx-progress-color: var(--cgx-color-danger);
}
.cgx-progress--status-info {
  --cgx-progress-color: var(--cgx-color-info);
}

/* ---- 线型 ---- */
.cgx-progress--line {
  display: flex;
  align-items: center;
  gap: var(--cgx-space-3);
  width: 100%;
}

.cgx-progress__track {
  position: relative;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  background: var(--cgx-progress-track);
}

.cgx-progress__bar {
  height: 100%;
  background: var(--cgx-progress-color);
  transition: width var(--cgx-duration-slow) var(--cgx-ease-out);
  will-change: width;
}

.cgx-progress--gradient .cgx-progress__bar {
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--cgx-progress-color) 55%, transparent),
    var(--cgx-progress-color)
  );
}

.cgx-progress--dashed .cgx-progress__bar {
  background-image: repeating-linear-gradient(
    115deg,
    var(--cgx-progress-color) 0 8px,
    transparent 8px 14px
  );
}

.cgx-progress.cgx-is-striped .cgx-progress__bar {
  background-image: linear-gradient(
    45deg,
    color-mix(in srgb, var(--cgx-progress-color) 30%, #fff) 25%,
    transparent 25% 50%,
    color-mix(in srgb, var(--cgx-progress-color) 30%, #fff) 50% 75%,
    transparent 75%
  );
  background-size: 14px 14px;
}

.cgx-progress.cgx-is-animated .cgx-progress__bar {
  animation: cgx-progress-stripes 0.8s linear infinite;
}

@keyframes cgx-progress-stripes {
  from {
    background-position: 0 0;
  }
  to {
    background-position: 14px 0;
  }
}

.cgx-progress.cgx-is-indeterminate .cgx-progress__bar {
  width: 40% !important;
  animation: cgx-progress-flow 1.6s var(--cgx-ease) infinite;
  background-image: repeating-linear-gradient(
    115deg,
    var(--cgx-progress-color) 0 10px,
    color-mix(in srgb, var(--cgx-progress-color) 55%, transparent) 10px 20px
  );
  background-size: 28px 100%;
}

@keyframes cgx-progress-flow {
  0% {
    transform: translateX(-100%);
    background-position: 0 0;
  }
  100% {
    transform: translateX(250%);
    background-position: 28px 0;
  }
}

.cgx-progress__text {
  flex: none;
  min-width: 42px;
  text-align: right;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-xs);
  font-variant-numeric: tabular-nums;
  color: var(--cgx-color-text-2);
}

/* ---- 环形 ---- */
.cgx-progress--circle {
  display: inline-flex;
}

.cgx-progress__circle {
  position: relative;
  width: var(--cgx-progress-size);
  height: var(--cgx-progress-size);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.cgx-progress__circle svg {
  display: block;
}

.cgx-progress__circle-track {
  stroke: var(--cgx-progress-track);
}

.cgx-progress__circle-bar {
  stroke: var(--cgx-progress-color);
  transition: stroke-dashoffset var(--cgx-duration-slow) var(--cgx-ease-out);
}

.cgx-progress__circle-text {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-lg);
  color: var(--cgx-color-text);
  font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
  .cgx-progress.cgx-is-indeterminate .cgx-progress__bar,
  .cgx-progress.cgx-is-animated .cgx-progress__bar {
    animation: none;
  }
}
</style>

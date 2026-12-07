<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxTimelineItem' })

const props = withDefaults(
  defineProps<{
    /** 节点颜色，可用预设名或任意 CSS 颜色 */
    color?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'default' | string
    /** 时间文字 */
    time?: string
    /** 是否显示为实心大圆点 */
    hollow?: boolean
    /** 自定义节点尺寸 */
    size?: number
    /** 节点图标（用内置 icon 名或插槽 dot） */
    icon?: string
    /** 是否隐藏连接线 */
    hideLine?: boolean
  }>(),
  { color: 'primary', hollow: false },
)

const { b, e, m, is, join, cssVars } = useNamespace('timeline-item')

const PRESET = ['primary', 'success', 'warning', 'danger', 'info', 'default'] as const

const colorClass = computed(() =>
  PRESET.includes(props.color as (typeof PRESET)[number]) ? m(props.color) : '',
)

const style = computed(() =>
  cssVars({
    dotColor: PRESET.includes(props.color as (typeof PRESET)[number]) ? undefined : props.color,
    dotSize: props.size ? addUnit(props.size) : undefined,
  }),
)

const classes = computed(() =>
  join(b(), colorClass.value, is('hollow', props.hollow), is('no-line', props.hideLine)),
)
</script>

<template>
  <li :class="classes" :style="style">
    <div :class="e('axis')">
      <span :class="e('dot')">
        <slot name="dot">
          <span v-if="!hollow" :class="e('dot-inner')" />
        </slot>
      </span>
      <span v-if="!hideLine" :class="e('line')" aria-hidden="true" />
    </div>

    <div :class="e('content')">
      <div v-if="time || $slots.time" :class="e('time')">
        <slot name="time">{{ time }}</slot>
      </div>
      <div v-if="$slots.default" :class="e('body')"><slot /></div>
    </div>
  </li>
</template>

<style>
.cgx-timeline-item {
  --cgx-timeline-dot-color: var(--cgx-color-primary);
  --cgx-timeline-dot-size: 11px;

  position: relative;
  display: flex;
  gap: var(--cgx-space-3);
  padding-bottom: var(--cgx-space-4);
}

.cgx-timeline-item:last-child {
  padding-bottom: 0;
}

.cgx-timeline-item--success {
  --cgx-timeline-dot-color: var(--cgx-color-success);
}
.cgx-timeline-item--warning {
  --cgx-timeline-dot-color: var(--cgx-color-warning);
}
.cgx-timeline-item--danger {
  --cgx-timeline-dot-color: var(--cgx-color-danger);
}
.cgx-timeline-item--info {
  --cgx-timeline-dot-color: var(--cgx-color-info);
}
.cgx-timeline-item--default {
  --cgx-timeline-dot-color: var(--cgx-color-text-3);
}

.cgx-timeline-item__axis {
  position: relative;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 5px;
}

.cgx-timeline-item__dot {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--cgx-timeline-dot-size);
  height: var(--cgx-timeline-dot-size);
  border-radius: 50%;
  background: var(--cgx-timeline-dot-color);
  box-shadow: 0 0 0 3px var(--cgx-color-surface);
}

.cgx-timeline-item.cgx-is-hollow .cgx-timeline-item__dot {
  background: var(--cgx-color-surface);
  border: 2px solid var(--cgx-timeline-dot-color);
}

.cgx-timeline-item__dot-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
}

.cgx-timeline-item__line {
  flex: 1;
  width: 0;
  margin-top: 2px;
  border-left: var(--cgx-timeline-line-style) 1px var(--cgx-timeline-line);
}

.cgx-timeline-item:last-child .cgx-timeline-item__line {
  display: none;
}

.cgx-timeline-item__content {
  flex: 1;
  min-width: 0;
  padding-bottom: 2px;
}

.cgx-timeline-item__time {
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  letter-spacing: 0.02em;
  margin-bottom: 2px;
}

.cgx-timeline-item__body {
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text-2);
  line-height: var(--cgx-line-height);
}
</style>

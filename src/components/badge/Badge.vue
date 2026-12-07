<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxBadge' })

const props = withDefaults(
  defineProps<{
    value?: number | string
    max?: number
    dot?: boolean
    /** 只显示小红点，不带数字 */
    hidden?: boolean
    type?: 'primary' | 'success' | 'warning' | 'danger' | 'info'
    showZero?: boolean
    /** [x, y] 偏移 */
    offset?: [number, number]
    standalone?: boolean
  }>(),
  { max: 99, type: 'danger' },
)

const { b, e, is, join } = useNamespace('badge')

const displayValue = computed(() => {
  const v = props.value
  if (typeof v === 'number') return v > props.max ? `${props.max}+` : String(v)
  return v
})

const show = computed(() => {
  if (props.hidden) return false
  if (props.dot) return true
  if (props.value === undefined || props.value === null) return false
  if (props.value === 0 || props.value === '0') return props.showZero
  return true
})

const style = computed(() => {
  const offset = props.offset
  return offset ? { transform: `translate(${offset[0]}px, ${offset[1]}px)` } : {}
})
</script>

<template>
  <span :class="join(b(), is('standalone', standalone))">
    <slot />
    <transition name="cgx-zoom">
      <sup
        v-if="show"
        :class="join(b('content'), `${e('content')}--${type}`, is('dot', dot), is('fixed', !standalone))"
        :style="style"
      >
        <template v-if="!dot">{{ displayValue }}</template>
      </sup>
    </transition>
  </span>
</template>

<style>
.cgx-badge {
  --cgx-badge-bg: var(--cgx-color-danger);
  position: relative;
  display: inline-flex;
  vertical-align: middle;
}

.cgx-badge__content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  font-family: var(--cgx-font-body);
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  color: #fff;
  background: var(--cgx-badge-bg);
  border-radius: var(--cgx-radius-full);
  box-shadow: 0 0 0 2px var(--cgx-color-surface);
  white-space: nowrap;
}

.cgx-badge__content.cgx-is-fixed {
  position: absolute;
  top: 0;
  right: 0;
  transform: translate(50%, -50%);
  transform-origin: 100% 0;
}

.cgx-badge__content.cgx-is-dot {
  width: 8px;
  min-width: 8px;
  height: 8px;
  padding: 0;
}

.cgx-badge__content.cgx-is-fixed.cgx-is-dot {
  right: 2px;
  top: 2px;
}

.cgx-badge__content.cgx-badge__content--primary {
  --cgx-badge-bg: var(--cgx-color-primary);
}
.cgx-badge__content.cgx-badge__content--success {
  --cgx-badge-bg: var(--cgx-color-success);
}
.cgx-badge__content.cgx-badge__content--warning {
  --cgx-badge-bg: var(--cgx-color-warning);
}
.cgx-badge__content.cgx-badge__content--info {
  --cgx-badge-bg: var(--cgx-color-info);
}
</style>

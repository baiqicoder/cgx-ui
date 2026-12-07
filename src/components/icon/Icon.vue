<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit } from '../../utils'
import { ICONS } from './icons'

defineOptions({ name: 'CgxIcon' })

const props = withDefaults(
  defineProps<{
    /** 内置图标名，见 ICONS */
    name?: string
    /** 尺寸，数字按 px 处理 */
    size?: number | string
    color?: string
    /** 旋转（loading 常用） */
    spin?: boolean
    /** 线宽 */
    strokeWidth?: number | string
  }>(),
  { size: 16, strokeWidth: 1.6, spin: false },
)

const { b, is } = useNamespace('icon')
const slots = useSlots()

const classes = computed(() => [b(), is('spin', props.spin)])
const style = computed(() => ({
  width: addUnit(props.size),
  height: addUnit(props.size),
  color: props.color,
}))
const markup = computed(() => (props.name ? (ICONS[props.name] ?? '') : ''))
const hasSlot = computed(() => !!slots.default)
</script>

<template>
  <svg
    v-if="hasSlot"
    :class="classes"
    :style="style"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <slot />
  </svg>
  <svg
    v-else-if="markup"
    :class="classes"
    :style="style"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
    v-html="markup"
  />
</template>

<style>
.cgx-icon {
  display: inline-block;
  flex: none;
  vertical-align: middle;
  overflow: visible;
}

.cgx-icon.cgx-is-spin {
  animation: cgx-icon-spin 1s linear infinite;
}

@keyframes cgx-icon-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

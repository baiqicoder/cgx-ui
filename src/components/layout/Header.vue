<script setup lang="ts">
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxHeader' })

withDefaults(
  defineProps<{
    /** 高度，数字按 px */
    height?: number | string
    /** 内容区最大宽度（居中） */
    maxWidth?: number | string
    /** 底部细线 */
    bordered?: boolean
    sticky?: boolean
    tag?: string
  }>(),
  { bordered: false, sticky: false, tag: 'header' },
)

const { b, is, join } = useNamespace('header')
</script>

<template>
  <component
    :is="tag"
    :class="join(b(), is('bordered', bordered), is('sticky', sticky))"
    :style="{
      height: typeof height === 'number' ? `${height}px` : height,
      '--cgx-header-max': typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth,
    }"
  >
    <slot />
  </component>
</template>

<style>
.cgx-header {
  display: flex;
  align-items: center;
  flex: none;
  gap: var(--cgx-space-3);
  height: 60px;
  padding: 0 var(--cgx-space-5);
  font-family: var(--cgx-font-display);
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
}

.cgx-header.cgx-is-bordered {
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-header.cgx-is-sticky {
  position: sticky;
  top: 0;
  z-index: 20;
  backdrop-filter: blur(10px);
  background: color-mix(in srgb, var(--cgx-color-surface) 86%, transparent);
}

.cgx-header > :first-child {
  margin-right: auto;
}
</style>

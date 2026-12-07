<script setup lang="ts">
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxFooter' })

withDefaults(
  defineProps<{
    height?: number | string
    padding?: number | string
    bordered?: boolean
    tag?: string
  }>(),
  { bordered: false, tag: 'footer' },
)

const { b, is, join } = useNamespace('footer')
</script>

<template>
  <component
    :is="tag"
    :class="join(b(), is('bordered', bordered))"
    :style="{
      height: typeof height === 'number' ? `${height}px` : height,
      '--cgx-footer-padding': typeof padding === 'number' ? `${padding}px` : padding,
    }"
  >
    <slot />
  </component>
</template>

<style>
.cgx-footer {
  flex: none;
  display: flex;
  align-items: center;
  gap: var(--cgx-space-3);
  padding: var(--cgx-footer-padding, 20px 24px);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface);
}

.cgx-footer.cgx-is-bordered {
  border-top: 1px solid var(--cgx-color-border);
}
</style>

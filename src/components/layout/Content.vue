<script setup lang="ts">
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxContent' })

withDefaults(
  defineProps<{
    /** 内边距，数字按 px */
    padding?: number | string
    /** 内容最大宽度（居中） */
    maxWidth?: number | string
    /** 内容区铺在卡片上 */
    card?: boolean
    tag?: string
  }>(),
  { padding: 24, tag: 'main' },
)

const { b, is, join } = useNamespace('content')
</script>

<template>
  <component
    :is="tag"
    :class="join(b(), is('card', card))"
    :style="{
      '--cgx-content-padding': typeof padding === 'number' ? `${padding}px` : padding,
      '--cgx-content-max': typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth,
    }"
  >
    <div :class="b('inner')">
      <slot />
    </div>
  </component>
</template>

<style>
.cgx-content {
  flex: auto;
  min-width: 0;
  min-height: 0;
  padding: var(--cgx-content-padding, 24px);
  color: var(--cgx-color-text-2);
}

.cgx-content__inner {
  max-width: var(--cgx-content-max, none);
  margin: 0 auto;
}

.cgx-content.cgx-is-card {
  background: var(--cgx-color-bg);
}

.cgx-content.cgx-is-card .cgx-content__inner {
  padding: var(--cgx-content-padding, 24px);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
}
</style>

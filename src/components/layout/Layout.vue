<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxLayout' })

const props = withDefaults(
  defineProps<{
    /** 是否有侧边栏：不传则自动检测（默认 true，需要显式关掉时传 false） */
    hasSider?: boolean
    /** 渲染成别的标签 */
    tag?: string
  }>(),
  { tag: 'section' },
)

const { b, is, join } = useNamespace('layout')

const classes = computed(() => join(b(), is('has-sider', props.hasSider)))
</script>

<template>
  <component :is="tag" :class="classes">
    <slot />
  </component>
</template>

<style>
.cgx-layout {
  display: flex;
  flex-direction: column;
  flex: auto;
  min-height: 0;
  background: var(--cgx-color-bg);
}

.cgx-layout.cgx-is-has-sider {
  flex-direction: row;
}

/* 嵌套的 Layout 不再重复铺底色 */
.cgx-layout .cgx-layout {
  background: transparent;
}
</style>

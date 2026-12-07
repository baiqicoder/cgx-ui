<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxParagraph' })

const props = withDefaults(
  defineProps<{
    /** 省略：true（默认 3 行）、行数或 { rows } */
    ellipsis?: boolean | number | { rows?: number }
    size?: 'sm' | 'md' | 'lg'
    type?: 'default' | 'secondary'
    /** 首行缩进（中文排版习惯） */
    indent?: boolean
    /** 行高倍率 */
    lineHeight?: number
    tag?: string
  }>(),
  { tag: 'p' },
)

const { b, m, is, join } = useNamespace('paragraph')

const rows = computed(() => {
  if (!props.ellipsis) return 0
  if (typeof props.ellipsis === 'number') return props.ellipsis
  if (typeof props.ellipsis === 'object') return props.ellipsis.rows ?? 3
  return 3
})

const classes = computed(() =>
  join(
    b(),
    m(props.size ?? 'md'),
    m(props.type ?? 'default'),
    is('ellipsis', !!props.ellipsis),
    is('indent', props.indent),
  ),
)

const style = computed(() => ({
  '--cgx-paragraph-rows': String(rows.value || 3),
  '--cgx-paragraph-lh': String(props.lineHeight ?? 1.75),
}))
</script>

<template>
  <component :is="tag" :class="classes" :style="style">
    <slot />
  </component>
</template>

<style>
.cgx-paragraph {
  margin: 0 0 0.9em;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  line-height: var(--cgx-paragraph-lh, 1.75);
  color: var(--cgx-color-text-2);
}

.cgx-paragraph:last-child {
  margin-bottom: 0;
}

.cgx-paragraph--sm {
  font-size: var(--cgx-font-size-sm);
}
.cgx-paragraph--lg {
  font-size: var(--cgx-font-size-lg);
}
.cgx-paragraph--secondary {
  color: var(--cgx-color-text-3);
}

.cgx-paragraph.cgx-is-indent {
  text-indent: 2em;
}

.cgx-paragraph.cgx-is-ellipsis {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--cgx-paragraph-rows, 3);
  line-clamp: var(--cgx-paragraph-rows, 3);
  overflow: hidden;
}
</style>

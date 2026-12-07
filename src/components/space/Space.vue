<script setup lang="ts">
import { Comment, Text, computed, useSlots, type VNode } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxSpace' })

const props = withDefaults(
  defineProps<{
    direction?: 'horizontal' | 'vertical'
    /** 间距：预设名、数字(px)、或 [水平, 垂直] */
    size?: 'sm' | 'md' | 'lg' | number | [number, number]
    wrap?: boolean
    align?: 'start' | 'center' | 'end' | 'baseline' | 'stretch'
    justify?: 'start' | 'center' | 'end' | 'space-between' | 'space-around'
    /** 分隔符（仅非 wrap 的简单场景） */
    split?: string
    /** 渲染成行内 flex */
    inline?: boolean
  }>(),
  { direction: 'horizontal', size: 'md', align: 'center', justify: 'start' },
)

const { b, m, is, join } = useNamespace('space')
const slots = useSlots()

const PRESET: Record<string, number> = { sm: 8, md: 12, lg: 20 }
const gapOf = (v: number | string) => (typeof v === 'number' ? v : (PRESET[v] ?? PRESET.md))

const style = computed(() => {
  const size = props.size
  const gap = Array.isArray(size) ? `${gapOf(size[1])}px ${gapOf(size[0])}px` : `${gapOf(size)}px`
  return { gap }
})

const classes = computed(() =>
  join(
    b(),
    m(props.direction),
    is('wrap', props.wrap),
    is('inline', props.inline),
    `cgx-space--align-${props.align}`,
    `cgx-space--justify-${props.justify}`,
  ),
)

/** 过滤掉注释 / 纯空白文本节点，避免多出无意义的分隔符 */
const nodes = computed<VNode[]>(() =>
  (slots.default?.({}) ?? []).filter((n: VNode) => n.type !== Comment && n.type !== Text),
)

/** 用函数式组件包一层，交给 <component :is> 渲染 */
const renders = computed(() => nodes.value.map((n) => () => n))
</script>

<template>
  <div :class="classes" :style="style">
    <template v-if="split && renders.length">
      <template v-for="(render, index) in renders" :key="index">
        <component :is="render" />
        <span v-if="index < renders.length - 1" :class="b('split')" aria-hidden="true">
          {{ split }}
        </span>
      </template>
    </template>
    <slot v-else />
  </div>
</template>

<style>
.cgx-space {
  display: flex;
}

.cgx-space.cgx-is-inline {
  display: inline-flex;
}

.cgx-space--horizontal {
  flex-direction: row;
}

.cgx-space--vertical {
  flex-direction: column;
}

.cgx-space--align-start {
  align-items: flex-start;
}
.cgx-space--align-center {
  align-items: center;
}
.cgx-space--align-end {
  align-items: flex-end;
}
.cgx-space--align-baseline {
  align-items: baseline;
}
.cgx-space--align-stretch {
  align-items: stretch;
}

.cgx-space--justify-start {
  justify-content: flex-start;
}
.cgx-space--justify-center {
  justify-content: center;
}
.cgx-space--justify-end {
  justify-content: flex-end;
}
.cgx-space--justify-space-between {
  justify-content: space-between;
}
.cgx-space--justify-space-around {
  justify-content: space-around;
}

.cgx-space.cgx-is-wrap {
  flex-wrap: wrap;
}

.cgx-space__split {
  color: var(--cgx-color-text-3);
  font-size: var(--cgx-font-size-sm);
  user-select: none;
}
</style>

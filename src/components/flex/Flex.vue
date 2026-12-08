<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxFlex' })

const props = withDefaults(
  defineProps<{
    /** 主轴方向 */
    direction?: 'horizontal' | 'vertical'
    /** 等价于 direction="vertical" */
    vertical?: boolean
    /** 是否换行，也可直接给 flex-wrap 的值 */
    wrap?: boolean | 'wrap' | 'nowrap' | 'wrap-reverse'
    /** 主轴对齐，支持简写 between / around / evenly */
    justify?: string
    /** 交叉轴对齐 */
    align?: string
    /** 间距：预设名、数字(px)、或 [水平, 垂直] */
    gap?: 'sm' | 'md' | 'lg' | number | [number, number]
    /** 自身 flex 简写，配合父级 flex 容器使用 */
    flex?: string | number
    /** 渲染成别的标签 */
    tag?: string
    /** 渲染成行内 flex */
    inline?: boolean
    /** 撑满可用宽度 */
    block?: boolean
  }>(),
  {
    direction: 'horizontal',
    vertical: false,
    wrap: false,
    justify: 'start',
    align: 'stretch',
    gap: 'md',
    tag: 'div',
    inline: false,
    block: false,
  },
)

const { b, m, is, join } = useNamespace('flex')

const GAP_PRESET: Record<string, number> = { sm: 8, md: 12, lg: 20 }
const gapOf = (v: number | string) => (typeof v === 'number' ? v : (GAP_PRESET[v] ?? GAP_PRESET.md))

/** 允许 antd / 原生 flex 写法混用，统一归一化 */
const JUSTIFY: Record<string, string> = {
  start: 'start',
  'flex-start': 'start',
  end: 'end',
  'flex-end': 'end',
  center: 'center',
  between: 'space-between',
  'space-between': 'space-between',
  around: 'space-around',
  'space-around': 'space-around',
  evenly: 'space-evenly',
  'space-evenly': 'space-evenly',
}

const ALIGN: Record<string, string> = {
  start: 'start',
  'flex-start': 'start',
  end: 'end',
  'flex-end': 'end',
  center: 'center',
  baseline: 'baseline',
  stretch: 'stretch',
}

const justify = computed(() => JUSTIFY[props.justify] ?? 'start')
const align = computed(() => ALIGN[props.align] ?? 'stretch')
const dir = computed(() => (props.vertical ? 'vertical' : props.direction))

const wrapMode = computed(() => {
  const w = props.wrap
  if (typeof w === 'string') return w
  return w ? 'wrap' : 'nowrap'
})

const style = computed(() => {
  const g = props.gap
  const out: Record<string, string> = {
    gap: Array.isArray(g) ? `${gapOf(g[1])}px ${gapOf(g[0])}px` : `${gapOf(g)}px`,
  }
  if (props.flex !== undefined && props.flex !== '') {
    out.flex = typeof props.flex === 'number' ? String(props.flex) : props.flex
  }
  return out
})

const classes = computed(() =>
  join(
    b(),
    m(dir.value),
    `cgx-flex--justify-${justify.value}`,
    `cgx-flex--align-${align.value}`,
    `cgx-flex--wrap-${wrapMode.value}`,
    is('inline', props.inline),
    is('block', props.block),
  ),
)
</script>

<template>
  <component :is="tag" :class="classes" :style="style">
    <slot />
  </component>
</template>

<style>
.cgx-flex {
  display: flex;
  min-width: 0;
}

.cgx-flex.cgx-is-inline {
  display: inline-flex;
}

.cgx-flex.cgx-is-block {
  width: 100%;
}

.cgx-flex--horizontal {
  flex-direction: row;
}

.cgx-flex--vertical {
  flex-direction: column;
}

.cgx-flex--wrap-wrap {
  flex-wrap: wrap;
}

.cgx-flex--wrap-nowrap {
  flex-wrap: nowrap;
}

.cgx-flex--wrap-wrap-reverse {
  flex-wrap: wrap-reverse;
}

.cgx-flex--justify-start {
  justify-content: flex-start;
}

.cgx-flex--justify-center {
  justify-content: center;
}

.cgx-flex--justify-end {
  justify-content: flex-end;
}

.cgx-flex--justify-space-between {
  justify-content: space-between;
}

.cgx-flex--justify-space-around {
  justify-content: space-around;
}

.cgx-flex--justify-space-evenly {
  justify-content: space-evenly;
}

.cgx-flex--align-start {
  align-items: flex-start;
}

.cgx-flex--align-center {
  align-items: center;
}

.cgx-flex--align-end {
  align-items: flex-end;
}

.cgx-flex--align-baseline {
  align-items: baseline;
}

.cgx-flex--align-stretch {
  align-items: stretch;
}
</style>

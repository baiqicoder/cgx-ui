<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxRow' })

const props = withDefaults(
  defineProps<{
    /** 列间距：数字（水平/垂直相同）或 [水平, 垂直] */
    gutter?: number | [number, number]
    justify?: 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly'
    align?: 'top' | 'middle' | 'bottom' | 'stretch' | 'baseline'
    wrap?: boolean
    /** 渲染成别的标签 */
    tag?: string
  }>(),
  { gutter: 0, justify: 'start', align: 'top', wrap: true, tag: 'div' },
)

const { b, is, join } = useNamespace('row')

/** gutter 用 CSS 变量下发，子 Col 直接继承，不用 provide/inject */
const style = computed(() => {
  const g = props.gutter
  const x = Array.isArray(g) ? g[0] : g
  const y = Array.isArray(g) ? g[1] : 0
  return {
    '--cgx-row-gutter-x': `${x}px`,
    '--cgx-row-gutter-y': `${y}px`,
  }
})

const classes = computed(() =>
  join(
    b(),
    is('wrap', props.wrap),
    `cgx-row--justify-${props.justify}`,
    `cgx-row--align-${props.align}`,
  ),
)
</script>

<template>
  <component :is="tag" :class="classes" :style="style">
    <slot />
  </component>
</template>

<style>
.cgx-row {
  display: flex;
  flex-direction: row;
  width: 100%;
  margin-left: calc(var(--cgx-row-gutter-x, 0px) / -2);
  margin-right: calc(var(--cgx-row-gutter-x, 0px) / -2);
}

.cgx-row.cgx-is-wrap {
  flex-wrap: wrap;
}

.cgx-row--justify-start {
  justify-content: flex-start;
}
.cgx-row--justify-center {
  justify-content: center;
}
.cgx-row--justify-end {
  justify-content: flex-end;
}
.cgx-row--justify-space-between {
  justify-content: space-between;
}
.cgx-row--justify-space-around {
  justify-content: space-around;
}
.cgx-row--justify-space-evenly {
  justify-content: space-evenly;
}

.cgx-row--align-top {
  align-items: flex-start;
}
.cgx-row--align-middle {
  align-items: center;
}
.cgx-row--align-bottom {
  align-items: flex-end;
}
.cgx-row--align-stretch {
  align-items: stretch;
}
.cgx-row--align-baseline {
  align-items: baseline;
}
</style>

<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxDescriptions' })

const props = withDefaults(
  defineProps<{
    title?: string
    /** 每行列数 */
    column?: number
    /** 带边框的表格样式 */
    bordered?: boolean
    direction?: 'horizontal' | 'vertical'
    size?: 'sm' | 'md' | 'lg'
    /** 标签列宽度（数字按 px） */
    labelWidth?: number | string
    /** 标签对齐 */
    labelAlign?: 'left' | 'right'
    /** 列最小宽度 */
    columnMinWidth?: number | string
  }>(),
  {
    column: 3,
    direction: 'horizontal',
    size: 'md',
    labelAlign: 'left',
    columnMinWidth: 120,
  },
)

const { b, e, m, is, join } = useNamespace('descriptions')

const style = computed(() => ({
  '--cgx-descriptions-columns': String(props.column),
  '--cgx-descriptions-label-width': addUnit(props.labelWidth),
  '--cgx-descriptions-column-min': addUnit(props.columnMinWidth),
}))

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    m(props.direction),
    is('bordered', props.bordered),
    m(`label-${props.labelAlign}`),
  ),
)
</script>

<template>
  <div :class="classes" :style="style">
    <div v-if="title || $slots.title || $slots.extra" :class="e('header')">
      <div :class="e('title')">
        <slot name="title">{{ title }}</slot>
      </div>
      <div v-if="$slots.extra" :class="e('extra')">
        <slot name="extra" />
      </div>
    </div>

    <div :class="e('body')">
      <slot />
    </div>
  </div>
</template>

<style>
.cgx-descriptions {
  --cgx-descriptions-columns: 3;
  --cgx-descriptions-column-min: 120px;

  width: 100%;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-2);
}

.cgx-descriptions__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--cgx-space-3);
  margin-bottom: var(--cgx-space-3);
}

.cgx-descriptions__title {
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-lg);
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--cgx-color-text);
}

.cgx-descriptions__body {
  display: grid;
  /*
   * column 是「最多几列」，不是「必须几列」。
   *
   * 原来写死 repeat(column, minmax(columnMinWidth, 1fr))：容器一窄，
   * column x columnMinWidth 就会撑破容器（390px 宽下 3 列 x 120px 溢出 26px）。
   * 改成 auto-fit + max(列最小宽, 100% / 列数)：
   * 空间够就是 column 列，不够就自动降成 2 列、1 列。
   */
  grid-template-columns: repeat(
    auto-fit,
    minmax(
      max(var(--cgx-descriptions-column-min), calc(100% / var(--cgx-descriptions-columns))),
      1fr
    )
  );
  gap: 0;
}

.cgx-descriptions.cgx-is-bordered .cgx-descriptions__body {
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  overflow: hidden;
}

.cgx-descriptions--sm {
  font-size: var(--cgx-font-size-xs);
}

.cgx-descriptions--lg {
  font-size: var(--cgx-font-size-md);
}
</style>

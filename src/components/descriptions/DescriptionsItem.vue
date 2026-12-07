<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxDescriptionsItem' })

const props = withDefaults(
  defineProps<{
    label?: string
    /** 占据的列数 */
    span?: number
    /** 标签列宽度覆盖 */
    labelWidth?: number | string
  }>(),
  { span: 1 },
)

const { b, e, is, join } = useNamespace('descriptions-item')

const style = computed(() => ({
  gridColumn: `span ${props.span}`,
  ...(props.labelWidth
    ? { '--cgx-descriptions-item-label-width': typeof props.labelWidth === 'number' ? `${props.labelWidth}px` : props.labelWidth }
    : {}),
}))

const classes = computed(() => join(b(), is('span-multi', props.span > 1)))
</script>

<template>
  <div :class="classes" :style="style">
    <div :class="e('label')">
      <slot name="label">{{ label }}</slot>
    </div>
    <div :class="e('value')">
      <slot />
    </div>
  </div>
</template>

<style>
.cgx-descriptions-item {
  display: flex;
  min-width: 0;
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-descriptions-item__label {
  flex: none;
  width: var(--cgx-descriptions-item-label-width, var(--cgx-descriptions-label-width, auto));
  min-width: 84px;
  padding: 10px 12px;
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface-2);
  font-size: 0.95em;
}

.cgx-descriptions-item__value {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  color: var(--cgx-color-text);
  word-break: break-word;
}

/* 纵向：标签在上 */
.cgx-descriptions--vertical .cgx-descriptions-item {
  flex-direction: column;
}

.cgx-descriptions--vertical .cgx-descriptions-item__label {
  width: auto;
  min-width: 0;
  background: transparent;
  padding-bottom: 2px;
}

.cgx-descriptions--vertical .cgx-descriptions-item__value {
  padding-top: 0;
}

/* 无边框：去掉底色与分隔线，改用间距 */
.cgx-descriptions:not(.cgx-is-bordered) .cgx-descriptions-item {
  border-bottom: 0;
  padding: 4px 0;
}

.cgx-descriptions:not(.cgx-is-bordered) .cgx-descriptions-item__label {
  background: transparent;
  padding-left: 0;
}

.cgx-descriptions:not(.cgx-is-bordered) .cgx-descriptions-item__value {
  padding-left: 0;
}

.cgx-descriptions--label-right .cgx-descriptions-item__label {
  text-align: right;
}

/* 有边框：用内部网格线 */
.cgx-descriptions.cgx-is-bordered .cgx-descriptions-item__label {
  border-right: 1px solid var(--cgx-color-border);
}

.cgx-descriptions.cgx-is-bordered .cgx-descriptions-item {
  border-right: 1px solid var(--cgx-color-border);
}
</style>

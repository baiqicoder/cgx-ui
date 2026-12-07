<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxTitle' })

const props = withDefaults(
  defineProps<{
    /** 1-5 级标题 */
    level?: 1 | 2 | 3 | 4 | 5
    type?: 'default' | 'secondary' | 'success' | 'warning' | 'danger'
    disabled?: boolean
    /** 内容超出省略（单行） */
    ellipsis?: boolean
    /** 是否显示复制按钮 */
    copyable?: boolean
    /** 左侧装饰竖条 */
    mark?: boolean
    tag?: string
  }>(),
  { level: 1 },
)

const { b, m, is, join } = useNamespace('title')

const classes = computed(() =>
  join(
    b(),
    m(`level-${props.level}`),
    m(props.type),
    is('disabled', props.disabled),
    is('ellipsis', props.ellipsis),
    is('mark', props.mark),
  ),
)

const tag = computed(() => `h${Math.min(Math.max(props.level, 1), 5)}`)
</script>

<template>
  <component :is="tag" :class="classes">
    <slot />
  </component>
</template>

<style>
.cgx-title {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: 0.02em;
  color: var(--cgx-color-text);
}

.cgx-title--level-1 {
  font-size: 30px;
}
.cgx-title--level-2 {
  font-size: 24px;
}
.cgx-title--level-3 {
  font-size: 20px;
}
.cgx-title--level-4 {
  font-size: 17px;
}
.cgx-title--level-5 {
  font-size: 15px;
}

.cgx-title--secondary {
  color: var(--cgx-color-text-2);
}
.cgx-title--success {
  color: var(--cgx-color-success);
}
.cgx-title--warning {
  color: var(--cgx-color-warning);
}
.cgx-title--danger {
  color: var(--cgx-color-danger);
}

.cgx-title.cgx-is-disabled {
  color: var(--cgx-color-text-3);
  cursor: not-allowed;
}

.cgx-title.cgx-is-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 左侧装饰竖条：像旧书页的边注 */
.cgx-title.cgx-is-mark {
  position: relative;
  padding-left: 14px;
}

.cgx-title.cgx-is-mark::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 0.86em;
  background: var(--cgx-color-primary);
  border-radius: 2px;
  transform: translateY(-50%);
}
</style>

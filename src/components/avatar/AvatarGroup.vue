<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxAvatarGroup' })

const props = withDefaults(
  defineProps<{
    /** 最多显示几个，其余折叠为 +N */
    max?: number
    size?: number | string | 'sm' | 'md' | 'lg'
    shape?: 'circle' | 'square'
    /** 重叠方向 */
    direction?: 'left' | 'right'
    /** 展开时显示全部 */
    expandable?: boolean
    total?: number
  }>(),
  { max: 4, size: 'md', shape: 'circle', direction: 'left' },
)

const emit = defineEmits<{ (e: 'expand'): void }>()

const { b, m, is, join } = useNamespace('avatar-group')

const PRESET: Record<string, number> = { sm: 28, md: 36, lg: 52 }

const px = computed(() => {
  const s = props.size
  if (typeof s === 'number') return s
  if (PRESET[s]) return PRESET[s]
  const n = parseInt(String(s), 10)
  return Number.isNaN(n) ? PRESET.md : n
})

const classes = computed(() =>
  join(b(), m(props.shape), m(props.direction), is('expandable', props.expandable)),
)

const style = computed(() => ({ '--cgx-avatar-group-size': `${px.value}px` }))

const onClick = () => {
  if (props.expandable) emit('expand')
}
</script>

<template>
  <div :class="classes" :style="style">
    <slot />
    <span v-if="total && total > 0" :class="b('rest')" @click="onClick">+{{ total }}</span>
  </div>
</template>

<style>
.cgx-avatar-group {
  --cgx-avatar-group-size: 36px;
  --cgx-avatar-group-overlap: calc(var(--cgx-avatar-group-size) * 0.28);

  display: inline-flex;
  align-items: center;
}

/* 子 Avatar 统一尺寸与描边，形成叠压效果 */
.cgx-avatar-group :deep(.cgx-avatar) {
  width: var(--cgx-avatar-group-size);
  height: var(--cgx-avatar-group-size);
  border: 2px solid var(--cgx-color-surface);
  box-shadow: none;
  transition: transform var(--cgx-duration) var(--cgx-ease-out),
    z-index 0s;
}

.cgx-avatar-group--circle :deep(.cgx-avatar) {
  border-radius: 50%;
}

.cgx-avatar-group--square :deep(.cgx-avatar) {
  border-radius: var(--cgx-radius-md);
}

/* 向右叠压（后来的盖住前面的） */
.cgx-avatar-group--right :deep(.cgx-avatar) + :deep(.cgx-avatar) {
  margin-left: calc(var(--cgx-avatar-group-overlap) * -1);
}

/* 向左叠压：默认，第一个在最上层 */
.cgx-avatar-group--left :deep(.cgx-avatar) {
  margin-left: calc(var(--cgx-avatar-group-overlap) * -1);
}

.cgx-avatar-group--left :deep(.cgx-avatar):first-child {
  margin-left: 0;
}

.cgx-avatar-group :deep(.cgx-avatar):hover {
  position: relative;
  z-index: 2;
  transform: translateY(-2px);
}

.cgx-avatar-group__rest {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: var(--cgx-avatar-group-size);
  height: var(--cgx-avatar-group-size);
  margin-left: calc(var(--cgx-avatar-group-overlap) * -1);
  font-family: var(--cgx-font-mono);
  font-size: calc(var(--cgx-avatar-group-size) * 0.32);
  font-weight: 600;
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface-2);
  border: 2px solid var(--cgx-color-surface);
  border-radius: 50%;
  cursor: default;
  user-select: none;
}

.cgx-avatar-group--square .cgx-avatar-group__rest {
  border-radius: var(--cgx-radius-md);
}

.cgx-avatar-group.cgx-is-expandable .cgx-avatar-group__rest {
  cursor: pointer;
}

.cgx-avatar-group.cgx-is-expandable .cgx-avatar-group__rest:hover {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
}
</style>

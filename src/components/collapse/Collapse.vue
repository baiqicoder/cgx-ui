<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { COLLAPSE_CONTEXT_KEY, type CollapseValue } from './context'

defineOptions({ name: 'CgxCollapse' })

const props = withDefaults(
  defineProps<{
    modelValue?: CollapseValue | CollapseValue[]
    /** 手风琴模式：同时只展开一个 */
    accordion?: boolean
    bordered?: boolean
    /** 无边框、无背景的极简样式 */
    ghost?: boolean
  }>(),
  { bordered: true },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: CollapseValue | CollapseValue[]): void
  (e: 'change', value: CollapseValue | CollapseValue[]): void
}>()

const { b, is, join } = useNamespace('collapse')

const names = ref<CollapseValue[]>([])

const register = (name: { value: CollapseValue }) => {
  names.value.push(name.value)
}
const unregister = (name: { value: CollapseValue }) => {
  const idx = names.value.indexOf(name.value)
  if (idx > -1) names.value.splice(idx, 1)
}

const activeKeys = computed<CollapseValue[]>(() => {
  const v = props.modelValue
  if (v === undefined) return []
  return Array.isArray(v) ? v : [v]
})

const isActive = (name: CollapseValue) => activeKeys.value.includes(name)

const toggle = (name: CollapseValue) => {
  let next: CollapseValue[]
  if (props.accordion) {
    next = isActive(name) ? [] : [name]
  } else {
    next = isActive(name) ? activeKeys.value.filter((k) => k !== name) : [...activeKeys.value, name]
  }
  const payload = props.accordion ? (next[0] ?? '') : next
  emit('update:modelValue', payload)
  emit('change', payload)
}

provide(COLLAPSE_CONTEXT_KEY, {
  activeKeys,
  accordion: computed(() => !!props.accordion),
  bordered: computed(() => !!props.bordered),
  toggle,
  isActive,
  register,
  unregister,
})

const classes = computed(() =>
  join(
    b(),
    is('accordion', props.accordion),
    is('bordered', props.bordered),
    is('ghost', props.ghost),
  ),
)
</script>

<template>
  <div :class="classes" role="presentation">
    <slot />
  </div>
</template>

<style>
.cgx-collapse {
  display: flex;
  flex-direction: column;
  width: 100%;
  background: var(--cgx-color-surface);
  border-radius: var(--cgx-radius-lg);
  overflow: hidden;
}

.cgx-collapse.cgx-is-bordered {
  border: 1px solid var(--cgx-color-border);
}

.cgx-collapse.cgx-is-ghost {
  background: transparent;
  border: 0;
  border-radius: 0;
}
</style>

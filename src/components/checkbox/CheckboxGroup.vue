<script setup lang="ts">
import { computed, provide } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { CHECKBOX_GROUP_KEY } from './context'
import type { Value } from './types'

defineOptions({ name: 'CgxCheckboxGroup' })

const props = withDefaults(
  defineProps<{
    modelValue?: Value[]
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg'
    /** 纵向排列 */
    vertical?: boolean
    /** 最大可选数量 */
    max?: number
    min?: number
  }>(),
  { modelValue: () => [] },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: Value[]): void
  (e: 'change', value: Value[]): void
}>()

const { b, is, join } = useNamespace('checkbox-group')

const value = computed(() => props.modelValue ?? [])

const toggle = (item: Value, checked: boolean) => {
  const current = value.value.slice()
  const idx = current.indexOf(item)
  if (checked && idx === -1) {
    if (props.max !== undefined && current.length >= props.max) return
    current.push(item)
  } else if (!checked && idx > -1) {
    if (props.min !== undefined && current.length <= props.min) return
    current.splice(idx, 1)
  } else {
    return
  }
  emit('update:modelValue', current)
  emit('change', current)
}

provide(CHECKBOX_GROUP_KEY, {
  value,
  disabled: computed(() => !!props.disabled),
  size: computed(() => props.size),
  toggle,
})
</script>

<template>
  <div :class="join(b(), is('vertical', vertical))" role="group">
    <slot />
  </div>
</template>

<style>
.cgx-checkbox-group {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--cgx-space-3) var(--cgx-space-4);
}

.cgx-checkbox-group.cgx-is-vertical {
  flex-direction: column;
  align-items: flex-start;
}
</style>

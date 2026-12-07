<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useId } from '../../composables/use-id'
import { RADIO_GROUP_KEY } from '../checkbox/context'
import type { Value } from '../checkbox/types'

defineOptions({ name: 'CgxRadioGroup' })

const props = withDefaults(
  defineProps<{
    modelValue?: Value
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg'
    vertical?: boolean
    /** 按钮样式 */
    button?: boolean
    name?: string
  }>(),
  {},
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: Value): void
  (e: 'change', value: Value): void
}>()

const { b, is, join } = useNamespace('radio-group')
const groupName = ref(props.name ?? useId('cgx-radio'))

const value = computed(() => props.modelValue)

const select = (next: Value) => {
  emit('update:modelValue', next)
  emit('change', next)
}

provide(RADIO_GROUP_KEY, {
  value,
  disabled: computed(() => !!props.disabled),
  size: computed(() => props.size),
  name: groupName,
  select,
})

// 把 button 透传给子 Radio
const provideButton = computed(() => props.button)
</script>

<template>
  <div
    :class="join(b(), is('vertical', vertical), is('button', button))"
    role="radiogroup"
  >
    <slot :button="provideButton" />
  </div>
</template>

<style>
.cgx-radio-group {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--cgx-space-3) var(--cgx-space-4);
}

.cgx-radio-group.cgx-is-vertical {
  flex-direction: column;
  align-items: flex-start;
}

.cgx-radio-group.cgx-is-button {
  gap: 8px;
}
</style>

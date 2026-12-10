<script setup lang="ts">
import { computed, inject, useSlots } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import CgxIcon from '../icon/Icon.vue'
import { CHECKBOX_GROUP_KEY } from './context'
import { useOwnValue } from './use-own-value'
import { useGlobalConfig } from '../config-provider/context'
import type { Value } from './types'

defineOptions({ name: 'CgxCheckbox' })

const props = withDefaults(
  defineProps<{
    modelValue?: boolean | Value
    /** 在 CheckboxGroup 内代表本项的值 */
    value?: Value
    label?: string | number
    disabled?: boolean
    /** 半选（表头全选常用） */
    indeterminate?: boolean
    size?: 'sm' | 'md' | 'lg'
    name?: string
  }>(),
  { modelValue: false },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean | Value): void
  (e: 'change', value: boolean | Value): void
}>()

const { b, e, m, is, join } = useNamespace('checkbox')
const slots = useSlots()
const group = inject(CHECKBOX_GROUP_KEY, null)

const ownValue = useOwnValue(props)

const checked = computed(() => {
  if (group) return group.value.value.includes(ownValue.value)
  return props.modelValue === true || props.modelValue === ownValue.value
})

const { disabled: globalDisabled, size: globalSize } = useGlobalConfig()
const disabled = computed(() => props.disabled || !!group?.disabled.value || globalDisabled.value)
const size = computed(() => props.size ?? group?.size.value ?? globalSize.value ?? 'md')

const classes = computed(() =>
  join(b(), m(size.value), is('checked', checked.value), is('disabled', disabled.value)),
)

const toggle = () => {
  if (disabled.value) return
  const next = !checked.value
  if (group) {
    group.toggle(ownValue.value, next)
  } else {
    emit('update:modelValue', next)
    emit('change', next)
  }
}
</script>

<template>
  <label :class="classes">
    <input
      type="checkbox"
      :class="e('native')"
      :checked="checked"
      :disabled="disabled"
      :name="name"
      @change="toggle"
    />
    <span :class="e('box')" aria-hidden="true">
      <CgxIcon v-if="checked && !indeterminate" name="check" :size="12" :stroke-width="2.6" />
      <span v-else-if="indeterminate" :class="e('dash')" />
    </span>
    <span v-if="label !== undefined || $slots.default" :class="e('label')">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style>
.cgx-checkbox {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text);
  line-height: 1.5;
  cursor: pointer;
  user-select: none;
  vertical-align: middle;
}

.cgx-checkbox.cgx-is-disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.cgx-checkbox__native {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.cgx-checkbox__box {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 17px;
  height: 17px;
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-surface);
  border: 1.5px solid var(--cgx-color-border-strong);
  border-radius: var(--cgx-radius-sm);
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-checkbox:hover:not(.cgx-is-disabled) .cgx-checkbox__box {
  border-color: var(--cgx-color-primary);
}

.cgx-checkbox.cgx-is-checked .cgx-checkbox__box {
  background: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary);
}

.cgx-checkbox__native:focus-visible + .cgx-checkbox__box {
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-checkbox__dash {
  width: 9px;
  height: 2px;
  background: currentColor;
  border-radius: 1px;
}

.cgx-checkbox__label {
  display: inline-block;
}

.cgx-checkbox--sm {
  font-size: var(--cgx-font-size-sm);
  gap: 6px;
}
.cgx-checkbox--sm .cgx-checkbox__box {
  width: 15px;
  height: 15px;
}

.cgx-checkbox--lg {
  font-size: var(--cgx-font-size-lg);
  gap: 10px;
}
.cgx-checkbox--lg .cgx-checkbox__box {
  width: 20px;
  height: 20px;
}
</style>

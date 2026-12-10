<script setup lang="ts">
import { computed, inject, useSlots } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { RADIO_GROUP_KEY } from '../checkbox/context'
import { useOwnValue } from '../checkbox/use-own-value'
import { useGlobalConfig } from '../config-provider/context'
import type { Value } from '../checkbox/types'

defineOptions({ name: 'CgxRadio' })

const props = withDefaults(
  defineProps<{
    modelValue?: Value
    value?: Value
    label?: string | number
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg'
    /** 按钮组样式（由 RadioGroup 的 button 控制） */
    button?: boolean
    name?: string
  }>(),
  {},
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: Value): void
  (e: 'change', value: Value): void
}>()

const { b, e, m, is, join } = useNamespace('radio')
const slots = useSlots()
const group = inject(RADIO_GROUP_KEY, null)

const ownValue = useOwnValue(props)
const checked = computed(() =>
  group ? group.value.value === ownValue.value : props.modelValue === ownValue.value,
)
const { disabled: globalDisabled, size: globalSize } = useGlobalConfig()
const disabled = computed(() => props.disabled || !!group?.disabled.value || globalDisabled.value)
const size = computed(() => props.size ?? group?.size.value ?? globalSize.value ?? 'md')
const asButton = computed(() => props.button)

const classes = computed(() =>
  join(
    b(),
    m(size.value),
    is('checked', checked.value),
    is('disabled', disabled.value),
    is('button', asButton.value),
  ),
)

const select = () => {
  if (disabled.value) return
  if (group) group.select(ownValue.value)
  else {
    emit('update:modelValue', ownValue.value)
    emit('change', ownValue.value)
  }
}
</script>

<template>
  <label :class="classes">
    <input
      type="radio"
      :class="e('native')"
      :checked="checked"
      :disabled="disabled"
      :name="group?.name.value ?? name"
      @change="select"
    />
    <span v-if="!asButton" :class="e('dot')" aria-hidden="true">
      <span :class="e('inner')" />
    </span>
    <span v-if="label !== undefined || $slots.default" :class="e('label')">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style>
.cgx-radio {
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

.cgx-radio.cgx-is-disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.cgx-radio__native {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.cgx-radio__dot {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 17px;
  height: 17px;
  background: var(--cgx-color-surface);
  border: 1.5px solid var(--cgx-color-border-strong);
  border-radius: 50%;
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-radio:hover:not(.cgx-is-disabled) .cgx-radio__dot {
  border-color: var(--cgx-color-primary);
}

.cgx-radio.cgx-is-checked .cgx-radio__dot {
  border-color: var(--cgx-color-primary);
}

.cgx-radio__inner {
  width: 9px;
  height: 9px;
  background: var(--cgx-color-primary);
  border-radius: 50%;
  transform: scale(0);
  transition: transform var(--cgx-duration-fast) var(--cgx-ease-out);
}

.cgx-radio.cgx-is-checked .cgx-radio__inner {
  transform: scale(1);
}

.cgx-radio__native:focus-visible + .cgx-radio__dot {
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

/* 按钮样式 */
.cgx-radio.cgx-is-button {
  gap: 0;
  padding: 0 14px;
  height: var(--cgx-control-height-md);
  justify-content: center;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-radio.cgx-is-button:hover:not(.cgx-is-disabled) {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary-border);
}

.cgx-radio.cgx-is-button.cgx-is-checked {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary);
}

.cgx-radio.cgx-is-button .cgx-radio__native:focus-visible ~ .cgx-radio__label {
  text-decoration: underline;
}

.cgx-radio--sm {
  font-size: var(--cgx-font-size-sm);
  gap: 6px;
}
.cgx-radio--sm .cgx-radio__dot {
  width: 15px;
  height: 15px;
}
.cgx-radio--sm .cgx-radio__inner {
  width: 7px;
  height: 7px;
}
.cgx-radio--sm.cgx-is-button {
  height: var(--cgx-control-height-sm);
  padding: 0 10px;
  font-size: var(--cgx-font-size-sm);
}

.cgx-radio--lg {
  font-size: var(--cgx-font-size-lg);
  gap: 10px;
}
.cgx-radio--lg .cgx-radio__dot {
  width: 20px;
  height: 20px;
}
.cgx-radio--lg .cgx-radio__inner {
  width: 11px;
  height: 11px;
}
.cgx-radio--lg.cgx-is-button {
  height: var(--cgx-control-height-lg);
  padding: 0 20px;
}
</style>

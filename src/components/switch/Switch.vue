<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useMergedDisabled, useMergedSize } from '../config-provider/context'

defineOptions({ name: 'CgxSwitch' })

type Value = boolean | string | number

const props = withDefaults(
  defineProps<{
    modelValue?: Value
    activeValue?: Value
    inactiveValue?: Value
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    loading?: boolean
    /** 轨道内显示文字 */
    inlinePrompt?: boolean
    activeText?: string
    inactiveText?: string
    /** 失败状态（红） */
    status?: 'default' | 'error'
    name?: string
  }>(),
  { modelValue: false, activeValue: true, inactiveValue: false, status: 'default' },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: Value): void
  (e: 'change', value: Value): void
}>()

const { b, e, m, is, join } = useNamespace('switch')

const checked = computed(() => props.modelValue === props.activeValue)
/** 全局 size / disabled：由 ConfigProvider 提供，组件自己传了优先 */
const size = useMergedSize(() => props.size)
const disabled = useMergedDisabled(() => props.disabled)

const blocked = computed(() => disabled.value || props.loading)

const classes = computed(() =>
  join(
    b(),
    m(size.value),
    m(`status-${props.status}`),
    is('checked', checked.value),
    is('disabled', disabled.value),
    is('loading', props.loading),
    is('inline', props.inlinePrompt),
  ),
)

const toggle = () => {
  if (blocked.value) return
  const next = checked.value ? props.inactiveValue : props.activeValue
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<template>
  <button
    type="button"
    role="switch"
    :class="classes"
    :aria-checked="checked"
    :aria-disabled="blocked || undefined"
    :disabled="disabled"
    :name="name"
    @click="toggle"
  >
    <span v-if="inlinePrompt" :class="e('label')">
      <span v-if="checked">{{ activeText }}</span>
      <span v-else>{{ inactiveText }}</span>
    </span>
    <span :class="e('handle')">
      <span v-if="loading" :class="e('spinner')" aria-hidden="true" />
    </span>
  </button>
</template>

<style>
.cgx-switch {
  --cgx-switch-w: 44px;
  --cgx-switch-h: 24px;
  --cgx-switch-gap: 2px;
  --cgx-switch-bg: var(--cgx-color-surface-active);
  --cgx-switch-bg-on: var(--cgx-color-primary);

  position: relative;
  display: inline-flex;
  align-items: center;
  flex: none;
  width: var(--cgx-switch-w);
  height: var(--cgx-switch-h);
  padding: var(--cgx-switch-gap);
  margin: 0;
  background: var(--cgx-switch-bg);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-full);
  cursor: pointer;
  transition: background-color var(--cgx-duration) var(--cgx-ease),
    border-color var(--cgx-duration) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
  -webkit-tap-highlight-color: transparent;
}

.cgx-switch:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-switch:focus-visible {
  outline: none;
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-switch.cgx-is-checked {
  background: var(--cgx-switch-bg-on);
  border-color: var(--cgx-switch-bg-on);
}

.cgx-switch--status-error.cgx-is-checked {
  --cgx-switch-bg-on: var(--cgx-color-danger);
}

.cgx-switch.cgx-is-disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.cgx-switch--sm {
  --cgx-switch-w: 34px;
  --cgx-switch-h: 20px;
}
.cgx-switch--lg {
  --cgx-switch-w: 56px;
  --cgx-switch-h: 30px;
}

.cgx-switch__handle {
  position: absolute;
  top: 50%;
  left: var(--cgx-switch-gap);
  display: flex;
  align-items: center;
  justify-content: center;
  width: calc(var(--cgx-switch-h) - var(--cgx-switch-gap) * 2 - 2px);
  height: calc(var(--cgx-switch-h) - var(--cgx-switch-gap) * 2 - 2px);
  background: var(--cgx-color-surface);
  border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);
  transform: translateY(-50%);
  transition: transform var(--cgx-duration) var(--cgx-ease-out),
    background-color var(--cgx-duration) var(--cgx-ease);
}

.cgx-switch.cgx-is-checked .cgx-switch__handle {
  transform: translate(
    calc(var(--cgx-switch-w) - var(--cgx-switch-h) - 1px),
    -50%
  );
}

.cgx-switch__spinner {
  width: 10px;
  height: 10px;
  border: 1.6px solid var(--cgx-color-text-3);
  border-top-color: transparent;
  border-radius: 50%;
  animation: cgx-switch-spin 0.7s linear infinite;
}

@keyframes cgx-switch-spin {
  to {
    transform: rotate(360deg);
  }
}

.cgx-switch__label {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 6px;
  font-family: var(--cgx-font-body);
  font-size: 11px;
  line-height: 1;
  color: var(--cgx-color-text-2);
  pointer-events: none;
  user-select: none;
  transition: color var(--cgx-duration) var(--cgx-ease);
}

.cgx-switch.cgx-is-checked .cgx-switch__label {
  color: var(--cgx-color-text-inverse);
}

.cgx-switch.cgx-is-inline {
  width: calc(var(--cgx-switch-w) + 12px);
}
</style>

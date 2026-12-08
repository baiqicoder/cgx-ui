<script setup lang="ts">
import { computed, useSlots, type Slots } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useMergedDisabled, useMergedSize } from '../config-provider/context'

defineOptions({ name: 'CgxButton' })

const props = withDefaults(
  defineProps<{
    /** 视觉类型 */
    type?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'text' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    /** 淡色底（描边 + 浅色背景） */
    plain?: boolean
    round?: boolean
    /** 正圆（只放图标） */
    circle?: boolean
    block?: boolean
    loading?: boolean
    loadingText?: string
    disabled?: boolean
    nativeType?: 'button' | 'submit' | 'reset'
    /** 渲染成别的标签，例如 a */
    tag?: string
  }>(),
  {
    type: 'default',
    nativeType: 'button',
    tag: 'button',
  },
)

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

const { b, e, m, is, join } = useNamespace('button')
const slots: Slots = useSlots()

/** 全局 size / disabled：由 ConfigProvider 提供，组件自己传了优先 */
const size = useMergedSize(() => props.size)
const disabled = useMergedDisabled(() => props.disabled)

const inactive = computed(() => disabled.value || props.loading)

const classes = computed(() =>
  join(
    b(),
    m(props.type),
    m(size.value),
    is('plain', props.plain),
    is('round', props.round),
    is('circle', props.circle),
    is('block', props.block),
    is('loading', props.loading),
    is('disabled', disabled.value),
  ),
)

const onClick = (event: MouseEvent) => {
  if (inactive.value) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  emit('click', event)
}
</script>

<template>
  <component
    :is="tag"
    :class="classes"
    :type="tag === 'button' ? nativeType : undefined"
    :disabled="tag === 'button' ? inactive : undefined"
    :aria-disabled="inactive || undefined"
    :aria-busy="loading || undefined"
    :tabindex="inactive && tag !== 'button' ? -1 : undefined"
    @click="onClick"
  >
    <span v-if="loading" :class="e('spinner')" aria-hidden="true" />
    <span v-else-if="slots.icon" :class="e('icon')"><slot name="icon" /></span>

    <span v-if="loading && loadingText" :class="e('text')">{{ loadingText }}</span>
    <span v-else-if="slots.default" :class="e('text')"><slot /></span>
  </component>
</template>

<style>
.cgx-button {
  --cgx-button-bg: var(--cgx-color-surface);
  --cgx-button-color: var(--cgx-color-text);
  --cgx-button-border: var(--cgx-color-border);
  --cgx-button-bg-hover: var(--cgx-color-surface-hover);
  --cgx-button-color-hover: var(--cgx-color-text);
  --cgx-button-border-hover: var(--cgx-color-border-strong);
  --cgx-button-bg-active: var(--cgx-color-surface-active);

  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: var(--cgx-control-height-md);
  padding: 0 18px;
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  font-weight: var(--cgx-button-font-weight);
  letter-spacing: 0.04em;
  line-height: 1;
  color: var(--cgx-button-color);
  background: var(--cgx-button-bg);
  border: 1px solid var(--cgx-button-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-xs);
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
  vertical-align: middle;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration) var(--cgx-ease),
    transform var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-button:hover {
  color: var(--cgx-button-color-hover);
  background: var(--cgx-button-bg-hover);
  border-color: var(--cgx-button-border-hover);
}

.cgx-button:active {
  background: var(--cgx-button-bg-active);
  transform: translateY(1px);
  box-shadow: none;
}

.cgx-button:focus-visible {
  outline: none;
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

/* ---- 尺寸 ---- */
.cgx-button--sm {
  height: var(--cgx-control-height-sm);
  padding: 0 12px;
  font-size: var(--cgx-font-size-sm);
  border-radius: var(--cgx-radius-sm);
}

.cgx-button--lg {
  height: var(--cgx-control-height-lg);
  padding: 0 26px;
  font-size: var(--cgx-font-size-lg);
  border-radius: var(--cgx-radius-lg);
}

/* ---- 类型 ---- */
.cgx-button--primary {
  --cgx-button-bg: var(--cgx-color-primary);
  --cgx-button-color: var(--cgx-color-text-inverse);
  --cgx-button-border: var(--cgx-color-primary);
  --cgx-button-bg-hover: var(--cgx-color-primary-hover);
  --cgx-button-color-hover: var(--cgx-color-text-inverse);
  --cgx-button-border-hover: var(--cgx-color-primary-hover);
  --cgx-button-bg-active: var(--cgx-color-primary-active);
  box-shadow: 0 2px 10px -4px var(--cgx-color-primary-border);
}

.cgx-button--success {
  --cgx-button-bg: var(--cgx-color-success);
  --cgx-button-color: var(--cgx-color-text-inverse);
  --cgx-button-border: var(--cgx-color-success);
  --cgx-button-bg-hover: color-mix(in srgb, var(--cgx-color-success) 86%, white);
  --cgx-button-color-hover: var(--cgx-color-text-inverse);
  --cgx-button-border-hover: color-mix(in srgb, var(--cgx-color-success) 86%, white);
}

.cgx-button--warning {
  --cgx-button-bg: var(--cgx-color-warning);
  --cgx-button-color: var(--cgx-color-text-inverse);
  --cgx-button-border: var(--cgx-color-warning);
  --cgx-button-bg-hover: color-mix(in srgb, var(--cgx-color-warning) 86%, white);
  --cgx-button-color-hover: var(--cgx-color-text-inverse);
  --cgx-button-border-hover: color-mix(in srgb, var(--cgx-color-warning) 86%, white);
}

.cgx-button--danger {
  --cgx-button-bg: var(--cgx-color-danger);
  --cgx-button-color: var(--cgx-color-text-inverse);
  --cgx-button-border: var(--cgx-color-danger);
  --cgx-button-bg-hover: color-mix(in srgb, var(--cgx-color-danger) 86%, white);
  --cgx-button-color-hover: var(--cgx-color-text-inverse);
  --cgx-button-border-hover: color-mix(in srgb, var(--cgx-color-danger) 86%, white);
}

.cgx-button--info {
  --cgx-button-bg: var(--cgx-color-info);
  --cgx-button-color: var(--cgx-color-text-inverse);
  --cgx-button-border: var(--cgx-color-info);
  --cgx-button-bg-hover: color-mix(in srgb, var(--cgx-color-info) 86%, white);
  --cgx-button-color-hover: var(--cgx-color-text-inverse);
  --cgx-button-border-hover: color-mix(in srgb, var(--cgx-color-info) 86%, white);
}

.cgx-button--text {
  --cgx-button-bg: transparent;
  --cgx-button-color: var(--cgx-color-primary);
  --cgx-button-border: transparent;
  --cgx-button-bg-hover: var(--cgx-color-primary-soft);
  --cgx-button-color-hover: var(--cgx-color-primary-hover);
  --cgx-button-border-hover: transparent;
  box-shadow: none;
}

.cgx-button--ghost {
  --cgx-button-bg: transparent;
  --cgx-button-color: var(--cgx-color-text-2);
  --cgx-button-border: transparent;
  --cgx-button-bg-hover: var(--cgx-color-surface-hover);
  --cgx-button-color-hover: var(--cgx-color-text);
  --cgx-button-border-hover: transparent;
  box-shadow: none;
}

/* ---- 淡色（plain） ---- */
.cgx-button.cgx-is-plain {
  --cgx-button-bg: var(--cgx-color-primary-soft);
  --cgx-button-color: var(--cgx-color-primary);
  --cgx-button-border: var(--cgx-color-primary-border);
  --cgx-button-bg-hover: color-mix(in srgb, var(--cgx-color-primary-soft) 60%, var(--cgx-color-primary));
  --cgx-button-color-hover: var(--cgx-color-primary-active);
  --cgx-button-border-hover: var(--cgx-color-primary);
  box-shadow: none;
}

.cgx-button--success.cgx-is-plain {
  --cgx-button-bg: var(--cgx-color-success-soft);
  --cgx-button-color: var(--cgx-color-success);
  --cgx-button-border: color-mix(in srgb, var(--cgx-color-success) 34%, transparent);
  --cgx-button-border-hover: var(--cgx-color-success);
}

.cgx-button--warning.cgx-is-plain {
  --cgx-button-bg: var(--cgx-color-warning-soft);
  --cgx-button-color: var(--cgx-color-warning);
  --cgx-button-border: color-mix(in srgb, var(--cgx-color-warning) 34%, transparent);
  --cgx-button-border-hover: var(--cgx-color-warning);
}

.cgx-button--danger.cgx-is-plain {
  --cgx-button-bg: var(--cgx-color-danger-soft);
  --cgx-button-color: var(--cgx-color-danger);
  --cgx-button-border: color-mix(in srgb, var(--cgx-color-danger) 34%, transparent);
  --cgx-button-border-hover: var(--cgx-color-danger);
}

.cgx-button--info.cgx-is-plain {
  --cgx-button-bg: var(--cgx-color-info-soft);
  --cgx-button-color: var(--cgx-color-info);
  --cgx-button-border: color-mix(in srgb, var(--cgx-color-info) 34%, transparent);
  --cgx-button-border-hover: var(--cgx-color-info);
}

/* ---- 形状 / 布局 ---- */
.cgx-button.cgx-is-round {
  border-radius: var(--cgx-radius-full);
}

.cgx-button.cgx-is-circle {
  width: var(--cgx-control-height-md);
  padding: 0;
  border-radius: var(--cgx-radius-full);
}

.cgx-button--sm.cgx-is-circle {
  width: var(--cgx-control-height-sm);
}

.cgx-button--lg.cgx-is-circle {
  width: var(--cgx-control-height-lg);
}

.cgx-button.cgx-is-block {
  display: flex;
  width: 100%;
}

/* ---- 状态 ---- */
.cgx-button.cgx-is-disabled,
.cgx-button:disabled {
  opacity: 0.52;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.cgx-button.cgx-is-loading {
  cursor: progress;
}

.cgx-button__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: -2px;
}

.cgx-button__text {
  display: inline-block;
}

.cgx-button__spinner {
  width: 1em;
  height: 1em;
  border-radius: 50%;
  border: 1.6px solid currentColor;
  border-top-color: transparent;
  animation: cgx-button-spin 0.7s linear infinite;
}

@keyframes cgx-button-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

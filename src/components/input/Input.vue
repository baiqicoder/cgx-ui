<script setup lang="ts">
import { computed, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useMergedDisabled, useMergedSize } from '../config-provider/context'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxInput' })

const props = withDefaults(
  defineProps<{
    modelValue?: string | number
    type?: string
    size?: 'sm' | 'md' | 'lg'
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    clearable?: boolean
    /** type=password 时提供眼睛切换 */
    showPassword?: boolean
    maxlength?: number
    showCount?: boolean
    /**
     * 自定义计数文案，例如 (count, max) => `${count} / ${max}`。
     * 返回空字符串则不显示计数。
     */
    formatCount?: (count: number, maxlength?: number) => string
    /** 文本域：true 或 { minRows, maxRows } */
    autosize?: boolean | { minRows?: number; maxRows?: number }
    /** 文本域行数 */
    rows?: number
    status?: 'default' | 'error' | 'warning' | 'success'
    /** 圆角胶囊 */
    round?: boolean
    /** 自动聚焦 */
    autofocus?: boolean
    name?: string
    autocomplete?: string
  }>(),
  { type: 'text', status: 'default', rows: 3 },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'input', value: string, event: Event): void
  (e: 'change', value: string, event: Event): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
  (e: 'clear'): void
  (e: 'enter', event: KeyboardEvent): void
}>()

const { b, e, m, is, join } = useNamespace('input')
const { locale } = useLocale()

const inputRef = ref<HTMLInputElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const focused = ref(false)
const passwordVisible = ref(false)
const composing = ref(false)

const isTextarea = computed(
  () => props.type === 'textarea' || !!props.autosize,
)

const realType = computed(() => {
  if (props.type !== 'password') return props.type
  return passwordVisible.value ? 'text' : 'password'
})

const value = computed(() => (props.modelValue === undefined || props.modelValue === null ? '' : String(props.modelValue)))
const length = computed(() => value.value.length)
/** 全局 size / disabled：由 ConfigProvider 提供，组件自己传了优先 */
const size = useMergedSize(() => props.size)
const disabled = useMergedDisabled(() => props.disabled)

/**
 * 计数文案。
 * 有 maxlength 时默认是「30 / 30」，没有就只显示当前字数。
 * formatCount 返回空字符串表示这次不显示计数。
 */
const countText = computed(() => {
  if (!props.showCount) return ''
  if (props.formatCount) return props.formatCount(length.value, props.maxlength) ?? ''
  return props.maxlength ? `${length.value} / ${props.maxlength}` : String(length.value)
})

const showClear = computed(
  () => props.clearable && !disabled.value && !props.readonly && length.value > 0,
)

const classes = computed(() =>
  join(
    b(),
    m(size.value),
    m(`status-${props.status}`),
    is('textarea', isTextarea.value),
    is('focused', focused.value),
    is('disabled', disabled.value),
    is('round', props.round),
  ),
)

const onInput = (event: Event) => {
  const el = event.target as HTMLInputElement
  let next = el.value
  if (props.maxlength && next.length > props.maxlength) {
    next = next.slice(0, props.maxlength)
    el.value = next
  }
  emit('update:modelValue', next)
  emit('input', next, event)
  if (isTextarea.value && props.autosize) resize()
}

const onChange = (event: Event) => emit('change', (event.target as HTMLInputElement).value, event)

const onCompositionStart = () => {
  composing.value = true
}
const onCompositionEnd = (event: CompositionEvent) => {
  composing.value = false
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}

const onFocus = (event: FocusEvent) => {
  focused.value = true
  emit('focus', event)
}
const onBlur = (event: FocusEvent) => {
  focused.value = false
  emit('blur', event)
}
const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter' && !composing.value) emit('enter', event)
}

const clear = () => {
  emit('update:modelValue', '')
  emit('clear')
  focus()
}

const focus = () => {
  const el = isTextarea.value ? textareaRef.value : inputRef.value
  el?.focus()
}

const blur = () => {
  const el = isTextarea.value ? textareaRef.value : inputRef.value
  el?.blur()
}

const resize = () => {
  const el = textareaRef.value
  if (!el) return
  const opt = typeof props.autosize === 'object' ? props.autosize : {}
  const lineHeight = 22
  const min = (opt.minRows ?? props.rows) * lineHeight
  const max = opt.maxRows ? opt.maxRows * lineHeight : Infinity
  el.style.height = 'auto'
  const next = Math.min(Math.max(el.scrollHeight, min), max)
  el.style.height = `${next}px`
  el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden'
}

defineExpose({ focus, blur, resize, inputRef, textareaRef })
</script>

<template>
  <div :class="classes">
    <span v-if="$slots.prefix" :class="e('prefix')"><slot name="prefix" /></span>

    <textarea
      v-if="isTextarea"
      ref="textareaRef"
      :class="e('inner')"
      :value="value"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :rows="rows"
      :maxlength="maxlength"
      :name="name"
      :autofocus="autofocus"
      @input="onInput"
      @change="onChange"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeydown"
    />

    <input
      v-else
      ref="inputRef"
      :class="e('inner')"
      :type="realType"
      :value="value"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :maxlength="maxlength"
      :name="name"
      :autocomplete="autocomplete"
      :autofocus="autofocus"
      @input="onInput"
      @change="onChange"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeydown"
      @compositionstart="onCompositionStart"
      @compositionend="onCompositionEnd"
    />

    <button
      v-if="showClear"
      type="button"
      :class="e('clear')"
      :aria-label="locale.clear"
      tabindex="-1"
      @mousedown.prevent
      @click="clear"
    >
      <CgxIcon name="close" :size="12" :stroke-width="2.2" />
    </button>

    <button
      v-if="showPassword && type === 'password'"
      type="button"
      :class="e('clear')"
      :aria-label="passwordVisible ? locale.hidePassword : locale.showPassword"
      tabindex="-1"
      @mousedown.prevent
      @click="passwordVisible = !passwordVisible"
    >
      <CgxIcon :name="passwordVisible ? 'eye' : 'lock'" :size="14" />
    </button>

    <!-- 单行：跟在输入框右侧；多行：绝对定位到右下角 -->
    <span
      v-if="countText"
      :class="[e('count'), isTextarea ? e('count-float') : '']"
    >
      {{ countText }}
    </span>

    <span v-if="$slots.suffix" :class="e('suffix')"><slot name="suffix" /></span>
  </div>
</template>

<style>
.cgx-input {
  --cgx-input-bg: var(--cgx-color-surface);
  --cgx-input-border: var(--cgx-color-border);
  --cgx-input-border-hover: var(--cgx-color-border-strong);
  --cgx-input-ring: var(--cgx-color-primary-soft);

  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: var(--cgx-control-height-md);
  padding: 0 10px;
  background: var(--cgx-input-bg);
  border: 1px solid var(--cgx-input-border);
  border-radius: var(--cgx-radius-md);
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-input:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-input-border-hover);
}

.cgx-input.cgx-is-focused {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-input-ring);
}

.cgx-input.cgx-is-round {
  border-radius: var(--cgx-radius-full);
  padding: 0 14px;
}

.cgx-input.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.68;
  cursor: not-allowed;
}

.cgx-input--status-error {
  --cgx-input-border: color-mix(in srgb, var(--cgx-color-danger) 60%, var(--cgx-color-border));
  --cgx-input-border-hover: var(--cgx-color-danger);
  --cgx-input-ring: var(--cgx-color-danger-soft);
}

.cgx-input--status-warning {
  --cgx-input-border: color-mix(in srgb, var(--cgx-color-warning) 60%, var(--cgx-color-border));
  --cgx-input-border-hover: var(--cgx-color-warning);
  --cgx-input-ring: var(--cgx-color-warning-soft);
}

.cgx-input--status-success {
  --cgx-input-border: color-mix(in srgb, var(--cgx-color-success) 60%, var(--cgx-color-border));
  --cgx-input-border-hover: var(--cgx-color-success);
  --cgx-input-ring: var(--cgx-color-success-soft);
}

.cgx-input__inner {
  flex: 1;
  min-width: 0;
  width: 100%;
  padding: 8px 0;
  margin: 0;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  line-height: 1.5;
  color: var(--cgx-color-text);
  background: transparent;
  border: 0;
  outline: none;
  appearance: none;
}

.cgx-input__inner::placeholder {
  color: var(--cgx-color-text-3);
}

.cgx-input__inner:disabled {
  cursor: not-allowed;
  color: var(--cgx-color-text-3);
}

.cgx-input--sm {
  min-height: var(--cgx-control-height-sm);
  padding: 0 8px;
}
.cgx-input--sm .cgx-input__inner {
  font-size: var(--cgx-font-size-sm);
  padding: 4px 0;
}

.cgx-input--lg {
  min-height: var(--cgx-control-height-lg);
  padding: 0 14px;
}
.cgx-input--lg .cgx-input__inner {
  font-size: var(--cgx-font-size-lg);
  padding: 10px 0;
}

.cgx-input.cgx-is-textarea {
  align-items: stretch;
  padding: 8px 10px 22px;
}

.cgx-input.cgx-is-textarea .cgx-input__inner {
  resize: vertical;
  min-height: 0;
  font-family: var(--cgx-font-body);
}

.cgx-input__prefix,
.cgx-input__suffix {
  display: inline-flex;
  align-items: center;
  color: var(--cgx-color-text-3);
  flex: none;
}

.cgx-input__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex: none;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface-2);
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-input__clear:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}

/* 多行文本域的计数：贴右下角，右边留出 resize 手柄的位置 */
.cgx-input__count-float {
  position: absolute;
  right: 18px;
  bottom: 5px;
  pointer-events: none;
}

.cgx-input__count {
  flex: none;
  font-family: var(--cgx-font-mono);
  font-size: 11px;
  color: var(--cgx-color-text-3);
  font-variant-numeric: tabular-nums;
  line-height: 1;
  white-space: nowrap;
  user-select: none;
}
</style>

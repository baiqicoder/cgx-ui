<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'

defineOptions({ name: 'CgxPinInput' })

const props = withDefaults(
  defineProps<{
    /** 完整值，v-model */
    modelValue?: string
    /** 位数 */
    length?: number
    /** number 会过滤掉非数字 */
    type?: 'text' | 'number'
    /** 密码模式：用圆点遮住已输入的字符 */
    mask?: boolean
    size?: 'sm' | 'md' | 'lg'
    status?: 'default' | 'error' | 'warning' | 'success'
    disabled?: boolean
    readonly?: boolean
    /** 挂载后自动聚焦第一格 */
    autofocus?: boolean
    /** 是否标记为一次性验证码（移动端可从短信里直接填入） */
    otp?: boolean
    /** 每 N 位插入一个分隔符，0 表示不分隔 */
    groupSize?: number
    /** 分隔符内容 */
    separator?: string
    /** 填满后自动失焦 */
    autoBlur?: boolean
    /** 无障碍分组名 */
    label?: string
  }>(),
  {
    modelValue: '',
    length: 4,
    type: 'text',
    size: 'md',
    status: 'default',
    autofocus: false,
    otp: false,
    groupSize: 0,
    separator: '-',
    autoBlur: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
  (e: 'complete', value: string): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
}>()

const { b, m, is, join } = useNamespace('pin-input')
const { locale, t } = useLocale()

const cells = ref<HTMLInputElement[]>([])
const chars = ref<string[]>([])
const focusedIndex = ref(-1)

function setCellRef(el: unknown, index: number) {
  if (el instanceof HTMLInputElement) cells.value[index] = el
}

/** 按当前配置过滤输入内容 */
function filter(text: string): string {
  return props.type === 'number' ? text.replace(/\D/g, '') : text
}

const value = computed(() => chars.value.join(''))

/** 把 modelValue 同步到内部格子 */
function syncFromModel(raw: string | undefined) {
  const next = Array.from({ length: props.length }, (_, i) => (raw ?? '')[i] ?? '')
  const changed =
    next.length !== chars.value.length || next.some((ch, i) => ch !== (chars.value[i] ?? ''))
  if (changed) chars.value = next
}

watch(() => props.modelValue, (v) => syncFromModel(v), { immediate: true })

watch(
  () => props.length,
  () => syncFromModel(props.modelValue),
)

/** 提交内部状态 */
function commit() {
  const next = value.value
  emit('update:modelValue', next)
  if (isComplete()) emit('complete', next)
}

/** 是否已填满 */
function isComplete(): boolean {
  return chars.value.length === props.length && chars.value.every(Boolean)
}

/** 填满后按配置自动失焦 */
function maybeAutoBlur() {
  if (!props.autoBlur || !isComplete()) return
  nextTick(() => cells.value[props.length - 1]?.blur())
}

function focusAt(index: number) {
  const target = Math.min(Math.max(index, 0), props.length - 1)
  nextTick(() => cells.value[target]?.focus())
}

function setChar(index: number, ch: string) {
  const next = chars.value.slice()
  next[index] = ch
  chars.value = next
  commit()
}

/** 从 index 开始依次填入，超出长度的丢弃 */
function fillFrom(index: number, text: string) {
  const next = chars.value.slice()
  let cursor = index
  for (const ch of text) {
    if (cursor >= props.length) break
    next[cursor] = ch
    cursor++
  }
  chars.value = next
  commit()
  focusAt(cursor)
  maybeAutoBlur()
}

function onInput(index: number, event: Event) {
  const el = event.target as HTMLInputElement
  const raw = filter(el.value)
  if (!raw) {
    el.value = ''
    setChar(index, '')
    return
  }
  // 一次进来多个字符（粘贴、输入法、短信自动填充）
  if (raw.length > 1) {
    fillFrom(index, raw)
    return
  }
  setChar(index, raw)
  el.value = raw
  if (index < props.length - 1) focusAt(index + 1)
  maybeAutoBlur()
}

function onKeydown(index: number, event: KeyboardEvent) {
  const key = event.key
  if (key === 'Backspace') {
    event.preventDefault()
    if (chars.value[index]) {
      setChar(index, '')
      return
    }
    if (index > 0) {
      setChar(index - 1, '')
      focusAt(index - 1)
    }
    return
  }
  if (key === 'Delete') {
    event.preventDefault()
    setChar(index, '')
    return
  }
  if (key === 'ArrowLeft') {
    event.preventDefault()
    focusAt(index - 1)
    return
  }
  if (key === 'ArrowRight') {
    event.preventDefault()
    focusAt(index + 1)
    return
  }
  if (key === 'Home') {
    event.preventDefault()
    focusAt(0)
    return
  }
  if (key === 'End') {
    event.preventDefault()
    focusAt(props.length - 1)
  }
}

function onPaste(index: number, event: ClipboardEvent) {
  const text = filter(event.clipboardData?.getData('text') ?? '')
  if (!text) return
  event.preventDefault()
  fillFrom(index, text)
}

function onFocus(index: number, event: FocusEvent) {
  focusedIndex.value = index
  emit('focus', event)
}

function onBlur(event: FocusEvent) {
  focusedIndex.value = -1
  emit('change', value.value)
  emit('blur', event)
}

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    m(`status-${props.status}`),
    m(props.groupSize > 0 ? 'separated' : false),
    is('disabled', props.disabled),
    is('readonly', props.readonly),
    is('mask', props.mask),
  ),
)

/** 每格 class */
function cellClass(index: number) {
  const base = b('cell')
  return join(
    base,
    focusedIndex.value === index ? `${base}--active` : '',
    chars.value[index] ? `${base}--filled` : '',
  )
}

/** 每格显示的字符 */
function displayOf(index: number): string {
  const ch = chars.value[index] ?? ''
  return props.mask && ch ? '•' : ch
}

onMounted(() => {
  if (props.autofocus) focusAt(0)
})

/** 聚焦第 index 格 */
function focus(index = 0) {
  focusAt(index)
}

/** 清空 */
function clear() {
  chars.value = Array.from({ length: props.length }, () => '')
  commit()
  focusAt(0)
}

defineExpose({ focus, clear, value })
</script>

<template>
  <div :class="classes" role="group" :aria-label="label || t(locale.pinLabel, { length })">
    <template v-for="(_, index) in length" :key="index">
      <span
        v-if="groupSize > 0 && index > 0 && index % groupSize === 0"
        :class="b('separator')"
        aria-hidden="true"
      >
        {{ separator }}
      </span>
      <input
        :ref="(el) => setCellRef(el, index)"
        :class="cellClass(index)"
        :value="displayOf(index)"
        type="text"
        :inputmode="type === 'number' ? 'numeric' : 'text'"
        :autocomplete="otp ? 'one-time-code' : 'off'"
        :disabled="disabled"
        :readonly="readonly"
        :aria-label="t(locale.pinDigit, { index: index + 1 })"
        maxlength="1"
        @input="onInput(index, $event)"
        @keydown="onKeydown(index, $event)"
        @paste="onPaste(index, $event)"
        @focus="onFocus(index, $event)"
        @blur="onBlur"
      />
    </template>
  </div>
</template>

<style>
.cgx-pin-input {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.cgx-pin-input__separator {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 8px;
  color: var(--cgx-color-text-3);
  font-size: var(--cgx-font-size-md);
  line-height: 1;
  user-select: none;
}

.cgx-pin-input--separated {
  gap: 6px;
}

.cgx-pin-input__cell {
  box-sizing: border-box;
  width: 36px;
  height: var(--cgx-control-height-md);
  padding: 0;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  background: var(--cgx-color-bg);
  color: var(--cgx-color-text);
  font-family: var(--cgx-font-mono, ui-monospace, Menlo, monospace);
  font-size: var(--cgx-font-size-lg);
  text-align: center;
  outline: none;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    background-color 0.15s ease;
}

.cgx-pin-input__cell::selection {
  background: var(--cgx-color-primary-soft);
}

.cgx-pin-input__cell:hover:not(:disabled):not(:read-only) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-pin-input__cell--active,
.cgx-pin-input__cell:focus {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 3px var(--cgx-color-primary-soft);
}

.cgx-pin-input__cell--filled {
  border-color: var(--cgx-color-border-strong);
  font-weight: 600;
}

.cgx-pin-input--mask .cgx-pin-input__cell {
  font-size: var(--cgx-font-size-xl);
  letter-spacing: 0;
}

/* 尺寸 */
.cgx-pin-input--sm {
  gap: 6px;
}

.cgx-pin-input--sm .cgx-pin-input__cell {
  width: 30px;
  height: var(--cgx-control-height-sm);
  font-size: var(--cgx-font-size-md);
}

.cgx-pin-input--lg {
  gap: 10px;
}

.cgx-pin-input--lg .cgx-pin-input__cell {
  width: 44px;
  height: var(--cgx-control-height-lg);
  font-size: var(--cgx-font-size-xl);
}

/* 状态 */
.cgx-pin-input--status-error .cgx-pin-input__cell {
  border-color: var(--cgx-color-danger);
}

.cgx-pin-input--status-error .cgx-pin-input__cell--active,
.cgx-pin-input--status-error .cgx-pin-input__cell:focus {
  box-shadow: 0 0 0 3px var(--cgx-color-danger-soft);
}

.cgx-pin-input--status-warning .cgx-pin-input__cell {
  border-color: var(--cgx-color-accent);
}

.cgx-pin-input--status-success .cgx-pin-input__cell {
  border-color: var(--cgx-color-success);
}

/* 禁用 / 只读 */
.cgx-pin-input.cgx-is-disabled .cgx-pin-input__cell {
  background: var(--cgx-color-bg-soft);
  color: var(--cgx-color-text-3);
  cursor: not-allowed;
}

.cgx-pin-input.cgx-is-readonly .cgx-pin-input__cell {
  background: var(--cgx-color-bg-soft);
}
</style>

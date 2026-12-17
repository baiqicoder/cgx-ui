<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useMergedDisabled, useMergedSize } from '../config-provider/context'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxInputNumber' })

const props = withDefaults(
  defineProps<{
    modelValue?: number | null
    min?: number
    max?: number
    step?: number
    /** 精度（小数位） */
    precision?: number
    disabled?: boolean
    readonly?: boolean
    size?: 'sm' | 'md' | 'lg'
    placeholder?: string
    /** 显示增减按钮 */
    controls?: boolean
    /** 按钮位置 */
    controlsPosition?: 'both' | 'right'
    /** 长按连续加减 */
    pressStep?: boolean
    status?: 'default' | 'error'
    align?: 'left' | 'center' | 'right'
    name?: string
    /** 前缀 / 后缀 */
    prefix?: string
    suffix?: string
  }>(),
  {
    min: -Infinity,
    max: Infinity,
    step: 1,
    controls: true,
    controlsPosition: 'both',
    pressStep: true,
    status: 'default',
    align: 'center',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: number | null): void
  (e: 'change', value: number | null, previous: number | null): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
}>()

const { b, e, m, is, join } = useNamespace('input-number')
const { locale } = useLocale()

const inputRef = ref<HTMLInputElement | null>(null)
const focused = ref(false)
/** 输入过程中保留原始文本，避免边输边被格式化打断 */
const draft = ref<string | null>(null)

const current = computed(() => (typeof props.modelValue === 'number' ? props.modelValue : null))

const clampValue = (v: number): number => {
  let next = Math.min(Math.max(v, props.min), props.max)
  if (props.precision !== undefined) {
    const factor = Math.pow(10, props.precision)
    next = Math.round(next * factor) / factor
  }
  return next
}

const display = computed(() => {
  if (draft.value !== null) return draft.value
  if (current.value === null) return ''
  return props.precision !== undefined
    ? current.value.toFixed(props.precision)
    : String(current.value)
})

/** 全局 size / disabled：由 ConfigProvider 提供，组件自己传了优先 */
const size = useMergedSize(() => props.size)
const disabled = useMergedDisabled(() => props.disabled)

const canDecrease = computed(() => !disabled.value && !props.readonly && current.value === null ? props.min < 0 : (current.value ?? 0) > props.min)
const canIncrease = computed(() => !disabled.value && !props.readonly && current.value === null ? props.max > 0 : (current.value ?? 0) < props.max)

const commit = (next: number | null) => {
  const prev = current.value
  if (next === prev) return
  emit('update:modelValue', next)
  emit('change', next, prev)
}

const stepBy = (dir: 1 | -1) => {
  if (disabled.value || props.readonly) return
  const base = current.value ?? 0
  commit(clampValue(base + dir * props.step))
}

const onInput = (event: Event) => {
  const raw = (event.target as HTMLInputElement).value
  draft.value = raw
  if (raw === '' || raw === '-') {
    commit(null)
    return
  }
  const n = Number(raw)
  if (!Number.isNaN(n)) commit(clampValue(n))
}

const onBlur = (event: FocusEvent) => {
  focused.value = false
  draft.value = null
  const raw = (event.target as HTMLInputElement).value
  if (raw !== '' && !Number.isNaN(Number(raw))) {
    const next = clampValue(Number(raw))
    if (next !== current.value) commit(next)
  }
  emit('blur', event)
}

const onFocus = (event: FocusEvent) => {
  focused.value = true
  emit('focus', event)
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    stepBy(1)
    draft.value = null
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    stepBy(-1)
    draft.value = null
  } else if (event.key === 'Enter') {
    draft.value = null
    inputRef.value?.blur()
  }
}

/* ---- 长按连续加减 ---- */
let holdTimer: ReturnType<typeof setTimeout> | null = null
let holdInterval: ReturnType<typeof setInterval> | null = null

const startHold = (dir: 1 | -1) => {
  stepBy(dir)
  if (!props.pressStep) return
  holdTimer = setTimeout(() => {
    holdInterval = setInterval(() => stepBy(dir), 70)
  }, 420)
}

const stopHold = () => {
  if (holdTimer) clearTimeout(holdTimer)
  if (holdInterval) clearInterval(holdInterval)
  holdTimer = null
  holdInterval = null
}

watch(
  () => props.modelValue,
  () => {
    if (draft.value !== null) draft.value = null
  },
)

const classes = computed(() =>
  join(
    b(),
    m(size.value),
    m(`status-${props.status}`),
    m(`controls-${props.controlsPosition}`),
    is('focused', focused.value),
    is('disabled', disabled.value),
    is('no-controls', !props.controls),
  ),
)
</script>

<template>
  <div :class="classes">
    <button
      v-if="controls && controlsPosition === 'both'"
      type="button"
      :class="join(e('btn'), e('btn--minus'))"
      :disabled="!canDecrease"
      :aria-label="locale.decrease"
      tabindex="-1"
      @mousedown.prevent="startHold(-1)"
      @mouseup="stopHold"
      @mouseleave="stopHold"
    >
      <CgxIcon name="minus" :size="12" :stroke-width="2.4" />
    </button>

    <div :class="e('wrap')">
      <span v-if="prefix" :class="e('affix')">{{ prefix }}</span>
      <input
        ref="inputRef"
        :class="e('inner')"
        type="text"
        inputmode="decimal"
        :value="display"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :name="name"
        :style="{ textAlign: align }"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
        @keydown="onKeydown"
      />
      <span v-if="suffix" :class="e('affix')">{{ suffix }}</span>
    </div>

    <button
      v-if="controls && controlsPosition === 'both'"
      type="button"
      :class="join(e('btn'), e('btn--plus'))"
      :disabled="!canIncrease"
      :aria-label="locale.increase"
      tabindex="-1"
      @mousedown.prevent="startHold(1)"
      @mouseup="stopHold"
      @mouseleave="stopHold"
    >
      <CgxIcon name="plus" :size="12" :stroke-width="2.4" />
    </button>

    <div v-if="controls && controlsPosition === 'right'" :class="e('stack')">
      <button
        type="button"
        :class="join(e('btn'), e('btn--stack'))"
        :disabled="!canIncrease"
        :aria-label="locale.increase"
        tabindex="-1"
        @mousedown.prevent="startHold(1)"
        @mouseup="stopHold"
        @mouseleave="stopHold"
      >
        <CgxIcon name="chevron-up" :size="10" :stroke-width="2.6" />
      </button>
      <button
        type="button"
        :class="join(e('btn'), e('btn--stack'))"
        :disabled="!canDecrease"
        :aria-label="locale.decrease"
        tabindex="-1"
        @mousedown.prevent="startHold(-1)"
        @mouseup="stopHold"
        @mouseleave="stopHold"
      >
        <CgxIcon name="chevron-down" :size="10" :stroke-width="2.6" />
      </button>
    </div>
  </div>
</template>

<style>
.cgx-input-number {
  display: inline-flex;
  align-items: stretch;
  width: 100%;
  min-height: var(--cgx-control-height-md);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  overflow: hidden;
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-input-number:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-input-number.cgx-is-focused {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-input-number.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.68;
}

.cgx-input-number--status-error {
  border-color: var(--cgx-color-danger);
}

.cgx-input-number__wrap {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  gap: 3px;
  padding: 0 8px;
}

.cgx-input-number__inner {
  flex: 1;
  min-width: 0;
  width: 100%;
  padding: 8px 0;
  margin: 0;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-md);
  font-variant-numeric: tabular-nums;
  color: var(--cgx-color-text);
  background: transparent;
  border: 0;
  outline: none;
  appearance: textfield;
  -moz-appearance: textfield;
}

.cgx-input-number__inner::-webkit-outer-spin-button,
.cgx-input-number__inner::-webkit-inner-spin-button {
  appearance: none;
  margin: 0;
}

.cgx-input-number__inner::placeholder {
  color: var(--cgx-color-text-3);
  font-family: var(--cgx-font-body);
}

.cgx-input-number__affix {
  flex: none;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.cgx-input-number__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 30px;
  padding: 0;
  margin: 0;
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface-2);
  border: 0;
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
  -webkit-tap-highlight-color: transparent;
}

.cgx-input-number__btn:hover:not(:disabled) {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
}

.cgx-input-number__btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.cgx-input-number__btn--minus {
  border-right: 1px solid var(--cgx-color-border);
}

.cgx-input-number__btn--plus {
  border-left: 1px solid var(--cgx-color-border);
}

.cgx-input-number__stack {
  display: flex;
  flex-direction: column;
  flex: none;
  border-left: 1px solid var(--cgx-color-border);
}

.cgx-input-number__btn--stack {
  width: 26px;
  height: 50%;
}

.cgx-input-number__btn--stack:first-child {
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-input-number--sm {
  min-height: var(--cgx-control-height-sm);
}
.cgx-input-number--sm .cgx-input-number__inner {
  padding: 4px 0;
  font-size: var(--cgx-font-size-sm);
}
.cgx-input-number--sm .cgx-input-number__btn {
  width: 24px;
}

.cgx-input-number--lg {
  min-height: var(--cgx-control-height-lg);
}
.cgx-input-number--lg .cgx-input-number__inner {
  padding: 10px 0;
  font-size: var(--cgx-font-size-lg);
}
.cgx-input-number--lg .cgx-input-number__btn {
  width: 36px;
}
</style>

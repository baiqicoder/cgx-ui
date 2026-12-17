<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import CgxIcon from '../icon/Icon.vue'
import CgxTimePicker from '../time-picker/TimePicker.vue'

defineOptions({ name: 'CgxTimeRangePicker' })

const props = withDefaults(
  defineProps<{
    /** [开始, 结束]，格式同 format */
    modelValue?: [string, string] | null
    /** 'HH:mm' 或 'HH:mm:ss' */
    format?: string
    placeholder?: [string, string] | string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    clearable?: boolean
    hourStep?: number
    minuteStep?: number
    secondStep?: number
    /** 整体可选的上下界，格式同 modelValue */
    minTime?: string
    maxTime?: string
    status?: 'default' | 'error'
    name?: string
    /** 结束早于开始时自动对调 */
    autoSwap?: boolean
    /** 区间不完整时是否仍然抛出（默认只在两端都有值时才 emit） */
    emitPartial?: boolean
  }>(),
  {
    format: 'HH:mm:ss',
    placeholder: undefined,
    size: 'md',
    clearable: true,
    hourStep: 1,
    minuteStep: 1,
    secondStep: 1,
    status: 'default',
    autoSwap: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: [string, string] | null): void
  (e: 'change', value: [string, string] | null): void
  (e: 'clear'): void
}>()

const { b, e, m, is, join } = useNamespace('time-range-picker')
const { locale } = useLocale()

const start = computed(() => props.modelValue?.[0] ?? '')
const end = computed(() => props.modelValue?.[1] ?? '')

const placeholders = computed<[string, string]>(() =>
  Array.isArray(props.placeholder)
    ? props.placeholder
    : props.placeholder !== undefined
      ? [props.placeholder, props.placeholder]
      : [locale.value.timeRangeStart, locale.value.timeRangeEnd],
)

/** "HH:mm:ss" -> 秒数，用于比较与自动对调 */
const toSeconds = (time: string): number => {
  const parts = time.split(':')
  const h = Number(parts[0] ?? 0) || 0
  const m = Number(parts[1] ?? 0) || 0
  const s = Number(parts[2] ?? 0) || 0
  return h * 3600 + m * 60 + s
}

const commit = (a: string, b: string) => {
  let next: [string, string] = [a, b]

  if (props.autoSwap && a && b && toSeconds(a) > toSeconds(b)) {
    next = [b, a]
  }

  // 只有两端都齐了才抛出，除非显式要求半成品
  if (!props.emitPartial && (!next[0] || !next[1])) return

  emit('update:modelValue', next)
  emit('change', next)
}

const onStart = (value: string) => commit(value, end.value)
const onEnd = (value: string) => commit(start.value, value)

const clear = () => {
  if (props.disabled) return
  emit('update:modelValue', null)
  emit('change', null)
  emit('clear')
}

/** 把区间约束下发给两个子选择器，避免选出不可能的组合 */
const startMax = computed(() => end.value || props.maxTime)
const endMin = computed(() => start.value || props.minTime)

const hasValue = computed(() => !!(start.value || end.value))

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    m(`status-${props.status}`),
    is('disabled', props.disabled),
    is('empty', !hasValue.value),
  ),
)
</script>

<template>
  <div :class="classes">
    <div :class="e('field')">
      <CgxTimePicker
        :model-value="start"
        :format="format"
        :size="size"
        :placeholder="placeholders[0]"
        :disabled="disabled"
        :clearable="false"
        :hour-step="hourStep"
        :minute-step="minuteStep"
        :second-step="secondStep"
        :min-time="minTime"
        :max-time="startMax"
        :status="status"
        @update:model-value="onStart"
      />
    </div>

    <span :class="e('sep')" aria-hidden="true">→</span>

    <div :class="e('field')">
      <CgxTimePicker
        :model-value="end"
        :format="format"
        :size="size"
        :placeholder="placeholders[1]"
        :disabled="disabled"
        :clearable="false"
        :hour-step="hourStep"
        :minute-step="minuteStep"
        :second-step="secondStep"
        :min-time="endMin"
        :max-time="maxTime"
        :status="status"
        @update:model-value="onEnd"
      />
    </div>

    <button
      v-if="clearable && hasValue && !disabled"
      type="button"
      :class="e('clear')"
      :aria-label="locale.clear"
      @click="clear"
    >
      <CgxIcon name="close" :size="11" :stroke-width="2.4" />
    </button>

    <input v-if="name" type="hidden" :name="name" :value="`${start},${end}`" />
  </div>
</template>

<style>
.cgx-time-range-picker {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  width: 100%;
  padding: 0 8px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-time-range-picker:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-time-range-picker--status-error {
  border-color: var(--cgx-color-danger);
}

.cgx-time-range-picker.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.68;
}

/* 内层选择器只保留内容，视觉边框交给外层容器 */
.cgx-time-range-picker .cgx-time-picker {
  border: 0;
  background: transparent;
  box-shadow: none;
  padding-left: 0;
  padding-right: 0;
}

.cgx-time-range-picker__field {
  flex: 1;
  min-width: 0;
}

.cgx-time-range-picker__sep {
  flex: none;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  user-select: none;
}

.cgx-time-range-picker__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 15px;
  height: 15px;
  margin-left: 2px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface-2);
  border: 0;
  border-radius: 50%;
  cursor: pointer;
}

.cgx-time-range-picker__clear:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}
</style>

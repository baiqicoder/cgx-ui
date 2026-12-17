<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useFloating } from '../../composables/use-floating'
import { useClickOutside } from '../../composables/use-click-outside'
import { useEscapeKey } from '../../composables/use-overlay'
import CgxIcon from '../icon/Icon.vue'
import CgxCalendar from '../calendar/Calendar.vue'
import { formatDate, parseDate, toDate } from '../calendar/date-utils'

defineOptions({ name: 'CgxDatePicker', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    modelValue?: Date | string | number | null
    placeholder?: string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    clearable?: boolean
    /** 展示 / 输入的格式 */
    format?: string
    /** 可选范围 */
    minDate?: Date | string | number
    maxDate?: Date | string | number
    disabledDate?: (date: Date) => boolean
    firstDayOfWeek?: number
    status?: 'default' | 'error'
    name?: string
    /** 允许手动输入 */
    editable?: boolean
  }>(),
  {
    placeholder: undefined,
    size: 'md',
    clearable: true,
    format: 'YYYY-MM-DD',
    firstDayOfWeek: 1,
    status: 'default',
    editable: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', date: Date | null): void
  (e: 'change', date: Date | null): void
  (e: 'clear'): void
  (e: 'visible-change', visible: boolean): void
}>()

const { b, e, m, is, join } = useNamespace('date-picker')
const { locale } = useLocale()
/** 占位符没传时用文案包里的 */
const placeholder = computed(() => props.placeholder ?? locale.value.datePlaceholder)

const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)

const open = ref(false)
const focused = ref(false)
const draft = ref('')

const value = computed(() => toDate(props.modelValue ?? null))
const display = computed(() => (value.value ? formatDate(value.value, props.format) : ''))

watch(
  () => props.modelValue,
  () => {
    draft.value = display.value
  },
  { immediate: true },
)

const floating = useFloating({
  reference: triggerRef,
  floating: panelRef,
  placement: 'bottom-start',
  visible: () => open.value,
  offset: 6,
})

const setOpen = (next: boolean) => {
  if (props.disabled || open.value === next) return
  open.value = next
  emit('visible-change', next)
  if (next) {
    draft.value = display.value
    nextTick(() => floating.update())
  }
}

const toggle = () => setOpen(!open.value)

useClickOutside([triggerRef, panelRef], () => setOpen(false), () => open.value)
useEscapeKey(() => setOpen(false), () => open.value)

const onPick = (date: Date | null) => {
  emit('update:modelValue', date)
  emit('change', date)
  setOpen(false)
}

const clear = (event?: MouseEvent) => {
  event?.stopPropagation()
  emit('update:modelValue', null)
  emit('change', null)
  emit('clear')
}

const commitDraft = () => {
  const parsed = parseDate(draft.value, props.format)
  if (parsed) {
    emit('update:modelValue', parsed)
    emit('change', parsed)
  } else {
    draft.value = display.value
  }
}

const onFocus = () => {
  focused.value = true
}

const onBlur = () => {
  focused.value = false
  commitDraft()
}

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    m(`status-${props.status}`),
    is('open', open.value),
    is('focused', focused.value),
    is('disabled', props.disabled),
  ),
)

const panelStyle = computed(() => ({
  ...floating.floatingStyle.value,
  minWidth: '288px',
}))

defineExpose({ open: () => setOpen(true), close: () => setOpen(false), focus: () => inputRef.value?.focus() })
</script>

<template>
  <div
    v-bind="$attrs"
    ref="triggerRef"
    :class="classes"
    :aria-expanded="open"
    :aria-disabled="disabled || undefined"
    role="combobox"
    @click="toggle"
  >
    <CgxIcon name="calendar" :size="15" :class="e('icon')" />

    <input
      v-if="editable"
      ref="inputRef"
      :class="e('input')"
      :value="open ? draft : display"
      :placeholder="placeholder"
      :disabled="disabled"
      :name="name"
      :aria-label="placeholder"
      @input="draft = ($event.target as HTMLInputElement).value"
      @keydown.enter.prevent="commitDraft"
      @focus="onFocus"
      @blur="onBlur"
      @click.stop="setOpen(true)"
    />
    <span v-else :class="join(e('input'), e('input--static'))">
      {{ display || placeholder }}
    </span>

    <button
      v-if="clearable && value && !disabled"
      type="button"
      :class="e('clear')"
      :aria-label="locale.clear"
      tabindex="-1"
      @mousedown.prevent
      @click="clear"
    >
      <CgxIcon name="close" :size="11" :stroke-width="2.4" />
    </button>
  </div>

  <Teleport to="body">
    <transition name="cgx-zoom">
      <div
        v-if="open"
        ref="panelRef"
        :class="b('panel')"
        :style="panelStyle"
        @click.stop
      >
        <CgxCalendar
          :model-value="value"
          :first-day-of-week="firstDayOfWeek"
          :min-date="minDate"
          :max-date="maxDate"
          :disabled-date="disabledDate"
          compact
          @update:model-value="onPick"
        />
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-date-picker {
  --cgx-date-picker-border: var(--cgx-color-border);

  display: inline-flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  min-height: var(--cgx-control-height-md);
  padding: 0 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-date-picker-border);
  border-radius: var(--cgx-radius-md);
  cursor: pointer;
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-date-picker:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-date-picker.cgx-is-open,
.cgx-date-picker.cgx-is-focused {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-date-picker.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.66;
  cursor: not-allowed;
}

.cgx-date-picker--status-error {
  --cgx-date-picker-border: var(--cgx-color-danger);
}

.cgx-date-picker__icon {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-date-picker.cgx-is-open .cgx-date-picker__icon {
  color: var(--cgx-color-primary);
}

.cgx-date-picker__input {
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-sm);
  font-variant-numeric: tabular-nums;
  color: inherit;
  background: transparent;
  border: 0;
  outline: none;
}

.cgx-date-picker__input::placeholder {
  font-family: var(--cgx-font-body);
  color: var(--cgx-color-text-3);
}

.cgx-date-picker__input--static {
  padding: 8px 0;
  color: var(--cgx-color-text-3);
}

.cgx-date-picker__input--static:not(:empty) {
  color: var(--cgx-color-text);
}

.cgx-date-picker__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 15px;
  height: 15px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface-2);
  border: 0;
  border-radius: 50%;
  cursor: pointer;
}

.cgx-date-picker__clear:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}

.cgx-date-picker--sm {
  min-height: var(--cgx-control-height-sm);
  padding: 0 8px;
}

.cgx-date-picker--lg {
  min-height: var(--cgx-control-height-lg);
  padding: 0 12px;
  font-size: var(--cgx-font-size-lg);
}

.cgx-date-picker__panel {
  z-index: var(--cgx-z-dropdown);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
}
</style>

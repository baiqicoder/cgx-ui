<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useFloating } from '../../composables/use-floating'
import { useClickOutside } from '../../composables/use-click-outside'
import { useEscapeKey } from '../../composables/use-overlay'
import CgxIcon from '../icon/Icon.vue'
import CgxCalendar from '../calendar/Calendar.vue'
import { formatDate, isSameDay, toDate } from '../calendar/date-utils'

defineOptions({ name: 'CgxDateRangePicker', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** [开始, 结束] */
    modelValue?: Array<Date | string | number | null> | null
    placeholder?: [string, string] | string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    clearable?: boolean
    format?: string
    minDate?: Date | string | number
    maxDate?: Date | string | number
    disabledDate?: (date: Date) => boolean
    firstDayOfWeek?: number
    status?: 'default' | 'error'
    name?: string
    /** 选择完整区间后自动收起 */
    closeOnComplete?: boolean
  }>(),
  {
    placeholder: undefined,
    size: 'md',
    clearable: true,
    format: 'YYYY-MM-DD',
    firstDayOfWeek: 1,
    status: 'default',
    closeOnComplete: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: [Date, Date] | null): void
  (e: 'change', value: [Date, Date] | null): void
  (e: 'clear'): void
  (e: 'visible-change', visible: boolean): void
}>()

const { b, e, m, is, join } = useNamespace('date-range-picker')
const { locale } = useLocale()

const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const open = ref(false)

/** 待确认的区间：先选 start，再选 end */
const pendingStart = ref<Date | null>(null)
const pendingEnd = ref<Date | null>(null)
/** 悬停预览：选了 start 后 hover 到某天，先把中间段显示出来 */
const hoverDate = ref<Date | null>(null)

/** 左侧面板显示的月份 */
const leftCursor = ref<Date>(new Date())
const rightCursor = ref<Date>(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1))

const parsed = computed<[Date | null, Date | null]>(() => {
  const v = props.modelValue
  if (!v || v.length < 2) return [null, null]
  return [toDate(v[0]), toDate(v[1])]
})

const hasValue = computed(() => !!(parsed.value[0] || parsed.value[1]))

const placeholders = computed<[string, string]>(() =>
  Array.isArray(props.placeholder)
    ? props.placeholder
    : props.placeholder !== undefined
      ? [props.placeholder, props.placeholder]
      : [locale.value.dateRangeStart, locale.value.dateRangeEnd],
)

const floating = useFloating({
  reference: triggerRef,
  floating: panelRef,
  placement: 'bottom-start',
  visible: () => open.value,
  offset: 6,
})

const panelStyle = computed(() => floating.floatingStyle.value)

const setOpen = (next: boolean) => {
  if (props.disabled || open.value === next) return
  open.value = next
  emit('visible-change', next)
  if (next) {
    pendingStart.value = parsed.value[0]
    pendingEnd.value = parsed.value[1]
    hoverDate.value = null
    const base = parsed.value[0] ?? new Date()
    leftCursor.value = new Date(base.getFullYear(), base.getMonth(), 1)
    rightCursor.value = new Date(base.getFullYear(), base.getMonth() + 1, 1)
  }
}

const toggle = () => setOpen(!open.value)

useClickOutside([triggerRef, panelRef], () => setOpen(false), () => open.value)
useEscapeKey(() => setOpen(false), () => open.value)

const commit = () => {
  if (pendingStart.value && pendingEnd.value) {
    const pair: [Date, Date] = [pendingStart.value, pendingEnd.value]
    emit('update:modelValue', pair)
    emit('change', pair)
    if (props.closeOnComplete) setOpen(false)
  }
}

/** 点击某天：没有 start 或区间已完整 → 重开一段 */
const onPick = (date: Date) => {
  if (!pendingStart.value || pendingEnd.value) {
    pendingStart.value = date
    pendingEnd.value = null
    hoverDate.value = null
    return
  }
  // 第二次点击：自动纠正顺序
  if (date.getTime() < pendingStart.value.getTime()) {
    pendingEnd.value = pendingStart.value
    pendingStart.value = date
  } else {
    pendingEnd.value = date
  }
  commit()
}

const isInRange = (date: Date) => {
  const start = pendingStart.value
  const end = pendingEnd.value ?? hoverDate.value
  if (!start || !end) return false
  const t = date.getTime()
  const a = Math.min(start.getTime(), end.getTime())
  const b = Math.max(start.getTime(), end.getTime())
  return t >= a && t <= b
}

const isEdge = (date: Date) =>
  isSameDay(date, pendingStart.value) || isSameDay(date, pendingEnd.value)

const clear = (event?: MouseEvent) => {
  event?.stopPropagation()
  emit('update:modelValue', null)
  emit('change', null)
  emit('clear')
  pendingStart.value = null
  pendingEnd.value = null
}

const displayStart = computed(() => (parsed.value[0] ? formatDate(parsed.value[0], props.format) : ''))
const displayEnd = computed(() => (parsed.value[1] ? formatDate(parsed.value[1], props.format) : ''))

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    m(`status-${props.status}`),
    is('open', open.value),
    is('disabled', props.disabled),
  ),
)

watch(open, (v) => {
  if (v) requestAnimationFrame(() => floating.update())
})

defineExpose({ open: () => setOpen(true), close: () => setOpen(false) })
</script>

<template>
  <div
    v-bind="$attrs"
    ref="triggerRef"
    :class="classes"
    role="combobox"
    :aria-expanded="open"
    :aria-disabled="disabled || undefined"
    @click="toggle"
  >
    <CgxIcon name="calendar" :size="15" :class="e('icon')" />

    <span :class="join(e('text'), is('placeholder', !displayStart))">
      {{ displayStart || placeholders[0] }}
    </span>
    <span :class="e('sep')" aria-hidden="true">→</span>
    <span :class="join(e('text'), is('placeholder', !displayEnd))">
      {{ displayEnd || placeholders[1] }}
    </span>

    <button
      v-if="clearable && hasValue && !disabled"
      type="button"
      :class="e('clear')"
      :aria-label="locale.clear"
      tabindex="-1"
      @mousedown.prevent
      @click="clear"
    >
      <CgxIcon name="close" :size="11" :stroke-width="2.4" />
    </button>

    <input v-if="name" type="hidden" :name="name" :value="`${displayStart},${displayEnd}`" />
  </div>

  <Teleport to="body">
    <transition name="cgx-zoom">
      <div
        v-if="open"
        ref="panelRef"
        :class="b('panel')"
        :style="panelStyle"
        @click.stop
        @mouseleave="hoverDate = null"
      >
        <div :class="e('panels')">
          <div :class="e('side')">
            <CgxCalendar
              v-model:panel-date="leftCursor"
              :model-value="pendingStart"
              :first-day-of-week="firstDayOfWeek"
              :min-date="minDate"
              :max-date="maxDate"
              :disabled-date="disabledDate"
              :show-today="false"
              compact
              @select="onPick"
            />
          </div>
          <div :class="e('side')">
            <CgxCalendar
              v-model:panel-date="rightCursor"
              :model-value="pendingEnd"
              :first-day-of-week="firstDayOfWeek"
              :min-date="minDate"
              :max-date="maxDate"
              :disabled-date="disabledDate"
              :show-today="false"
              compact
              @select="onPick"
            />
          </div>
        </div>

        <footer :class="e('footer')">
          <span :class="e('hint')">
            <template v-if="pendingStart && !pendingEnd">{{ locale.dateRangePickEnd }}</template>
            <template v-else-if="pendingStart && pendingEnd">
              {{ formatDate(pendingStart, format) }} ~ {{ formatDate(pendingEnd, format) }}
            </template>
            <template v-else>{{ locale.dateRangePickStart }}</template>
          </span>
          <button type="button" :class="e('reset')" @click="clear">{{ locale.clear }}</button>
        </footer>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-date-range-picker {
  --cgx-drp-border: var(--cgx-color-border);

  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: var(--cgx-control-height-md);
  padding: 0 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-drp-border);
  border-radius: var(--cgx-radius-md);
  cursor: pointer;
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-date-range-picker:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-date-range-picker.cgx-is-open {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-date-range-picker.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.66;
  cursor: not-allowed;
}

.cgx-date-range-picker--status-error {
  --cgx-drp-border: var(--cgx-color-danger);
}

.cgx-date-range-picker__icon {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-date-range-picker.cgx-is-open .cgx-date-range-picker__icon {
  color: var(--cgx-color-primary);
}

.cgx-date-range-picker__text {
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-sm);
  font-variant-numeric: tabular-nums;
  color: var(--cgx-color-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-date-range-picker__text.cgx-is-placeholder {
  font-family: var(--cgx-font-body);
  color: var(--cgx-color-text-3);
}

.cgx-date-range-picker__sep {
  flex: none;
  color: var(--cgx-color-text-3);
  font-size: var(--cgx-font-size-xs);
}

.cgx-date-range-picker__clear {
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

.cgx-date-range-picker__clear:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}

.cgx-date-range-picker--sm {
  min-height: var(--cgx-control-height-sm);
  padding: 0 8px;
}

.cgx-date-range-picker--lg {
  min-height: var(--cgx-control-height-lg);
  padding: 0 12px;
}

.cgx-date-range-picker__panel {
  z-index: var(--cgx-z-dropdown);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
  overflow: hidden;
}

.cgx-date-range-picker__panels {
  display: flex;
  gap: 4px;
  padding: 6px;
}

.cgx-date-range-picker__side + .cgx-date-range-picker__side {
  border-left: 1px dashed var(--cgx-color-border);
  padding-left: 6px;
}

.cgx-date-range-picker__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-top: 1px solid var(--cgx-color-border);
  background: var(--cgx-color-surface-2);
}

.cgx-date-range-picker__hint {
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.cgx-date-range-picker__reset {
  padding: 3px 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-full);
  cursor: pointer;
}

.cgx-date-range-picker__reset:hover {
  color: var(--cgx-color-danger);
  border-color: var(--cgx-color-danger);
}

@media (max-width: 767px) {
  .cgx-date-range-picker__panels {
    flex-direction: column;
  }
  .cgx-date-range-picker__side + .cgx-date-range-picker__side {
    border-left: 0;
    border-top: 1px dashed var(--cgx-color-border);
    padding-left: 0;
    padding-top: 6px;
  }
}
</style>

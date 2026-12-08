<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import CgxIcon from '../icon/Icon.vue'
import {
  buildMonthGrid,
  formatDate,
  isSameDay,
  isSameMonth,
  rotatedWeekLabels,
  startOfDay,
  toDate,
} from './date-utils'

defineOptions({ name: 'CgxCalendar' })

const props = withDefaults(
  defineProps<{
    /** 选中的日期（v-model） */
    modelValue?: Date | string | number | null
    /** 当前展示的月份 */
    panelDate?: Date | string | number | null
    /** 0 = 周日开头，1 = 周一开头 */
    firstDayOfWeek?: number
    /** 禁用日期 */
    disabledDate?: (date: Date) => boolean
    minDate?: Date | string | number
    maxDate?: Date | string | number
    /** 是否显示「今天」按钮 */
    showToday?: boolean
    /** 紧凑模式（用于下拉面板） */
    compact?: boolean
    /** 显示周序号 */
    showWeekNumber?: boolean
    /** 高亮今天 */
    highlightToday?: boolean
    /** 自定义日期单元格内容 */
    dateCellRender?: (date: Date) => string
  }>(),
  { firstDayOfWeek: 1, showToday: true, highlightToday: true, compact: false },
)

const emit = defineEmits<{
  (e: 'update:modelValue', date: Date | null): void
  (e: 'update:panelDate', date: Date): void
  (e: 'change', date: Date | null): void
  (e: 'select', date: Date): void
}>()

const { b, e, m, is, join } = useNamespace('calendar')

const selected = computed(() => toDate(props.modelValue ?? null))

const cursor = ref<Date>(toDate(props.panelDate ?? null) ?? selected.value ?? new Date())

watch(
  () => props.panelDate,
  (v) => {
    const d = toDate(v ?? null)
    if (d) cursor.value = d
  },
)

const viewYear = computed(() => cursor.value.getFullYear())
const viewMonth = computed(() => cursor.value.getMonth())

const weekLabels = computed(() => rotatedWeekLabels(props.firstDayOfWeek))
const today = startOfDay(new Date())

const grid = computed(() => buildMonthGrid(viewYear.value, viewMonth.value, props.firstDayOfWeek))

const min = computed(() => toDate(props.minDate ?? null))
const max = computed(() => toDate(props.maxDate ?? null))

const isDisabled = (date: Date) => {
  if (min.value && startOfDay(date) < startOfDay(min.value)) return true
  if (max.value && startOfDay(date) > startOfDay(max.value)) return true
  return props.disabledDate?.(date) ?? false
}

const setCursor = (next: Date) => {
  cursor.value = next
  emit('update:panelDate', next)
}

const shiftMonth = (delta: number) => {
  const next = new Date(viewYear.value, viewMonth.value + delta, 1)
  setCursor(next)
}

const shiftYear = (delta: number) => {
  const next = new Date(viewYear.value + delta, viewMonth.value, 1)
  setCursor(next)
}

const pick = (date: Date) => {
  if (isDisabled(date)) return
  emit('update:modelValue', date)
  emit('change', date)
  emit('select', date)
}

const goToday = () => {
  setCursor(new Date(today.getTime()))
  pick(today)
}

const cellClasses = (date: Date) =>
  join(
    e('cell'),
    is('other-month', !isSameMonth(date, cursor.value)),
    is('selected', isSameDay(date, selected.value)),
    is('today', props.highlightToday && isSameDay(date, today)),
    is('disabled', isDisabled(date)),
  )

/** 按周分组，便于显示周序号 */
const weeks = computed(() => {
  const out: Array<{ key: string; days: Date[]; weekNo: number }> = []
  for (let i = 0; i < grid.value.length; i += 7) {
    const days = grid.value.slice(i, i + 7)
    out.push({ key: formatDate(days[0]), days, weekNo: weekNumberOf(days[0]) })
  }
  return out
})

function weekNumberOf(date: Date) {
  const target = new Date(date.getTime())
  const dayNr = (target.getDay() + 6) % 7
  target.setDate(target.getDate() - dayNr + 3)
  const firstThursday = new Date(target.getFullYear(), 0, 4)
  const diff = target.getTime() - firstThursday.getTime()
  return 1 + Math.round(diff / (7 * 24 * 3600 * 1000))
}

const classes = computed(() =>
  join(b(), is('compact', props.compact), is('week-number', props.showWeekNumber)),
)

defineExpose({ shiftMonth, shiftYear, goToday, cursor })
</script>

<template>
  <div :class="classes">
    <header :class="e('header')">
      <slot name="header" :year="viewYear" :month="viewMonth + 1" :shift="shiftMonth">
        <div :class="e('nav')">
          <button type="button" :class="e('nav-btn')" aria-label="上一年" @click="shiftYear(-1)">
            <CgxIcon name="chevron-left" :size="13" :stroke-width="2.2" />
            <CgxIcon name="chevron-left" :size="13" :stroke-width="2.2" />
          </button>
          <button type="button" :class="e('nav-btn')" aria-label="上个月" @click="shiftMonth(-1)">
            <CgxIcon name="chevron-left" :size="14" :stroke-width="2.2" />
          </button>
        </div>

        <div :class="e('title')">
          <span :class="e('title-year')">{{ viewYear }}</span>
          <span :class="e('title-month')">{{ viewMonth + 1 }} 月</span>
        </div>

        <div :class="e('nav')">
          <button type="button" :class="e('nav-btn')" aria-label="下个月" @click="shiftMonth(1)">
            <CgxIcon name="chevron-right" :size="14" :stroke-width="2.2" />
          </button>
          <button type="button" :class="e('nav-btn')" aria-label="下一年" @click="shiftYear(1)">
            <CgxIcon name="chevron-right" :size="13" :stroke-width="2.2" />
            <CgxIcon name="chevron-right" :size="13" :stroke-width="2.2" />
          </button>
        </div>
      </slot>
    </header>

    <div :class="e('weekdays')">
      <span v-if="showWeekNumber" :class="e('weekday')">周</span>
      <span v-for="label in weekLabels" :key="label" :class="e('weekday')">{{ label }}</span>
    </div>

    <div :class="e('body')">
      <div v-for="week in weeks" :key="week.key" :class="e('week')">
        <span v-if="showWeekNumber" :class="e('week-no')">{{ week.weekNo }}</span>
        <button
          v-for="day in week.days"
          :key="day.getTime()"
          type="button"
          :class="cellClasses(day)"
          :disabled="isDisabled(day)"
          :aria-selected="isSameDay(day, selected)"
          :aria-label="formatDate(day, 'YYYY年MM月DD日')"
          @click="pick(day)"
        >
          <span :class="e('day')">{{ day.getDate() }}</span>
          <span v-if="dateCellRender" :class="e('day-extra')">{{ dateCellRender(day) }}</span>
        </button>
      </div>
    </div>

    <footer v-if="showToday || $slots.footer" :class="e('footer')">
      <slot name="footer">
        <button type="button" :class="e('today')" @click="goToday">回到今天</button>
        <span :class="e('selected-text')">{{ formatDate(selected) || '未选择' }}</span>
      </slot>
    </footer>
  </div>
</template>

<style>
.cgx-calendar {
  width: 100%;
  max-width: 320px;
  padding: 12px;
  font-family: var(--cgx-font-body);
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border-radius: var(--cgx-radius-md);
}

.cgx-calendar.cgx-is-compact {
  padding: 6px;
}

.cgx-calendar__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 10px;
}

.cgx-calendar__nav {
  display: flex;
  align-items: center;
  gap: 1px;
}

.cgx-calendar__nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  width: 24px;
  height: 24px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-calendar__nav-btn svg + svg {
  margin-left: -6px;
}

.cgx-calendar__nav-btn:hover {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
}

.cgx-calendar__title {
  display: flex;
  align-items: baseline;
  gap: 5px;
  font-family: var(--cgx-font-display);
}

.cgx-calendar__title-year {
  font-size: var(--cgx-font-size-md);
  font-weight: 600;
  letter-spacing: 0.04em;
}

.cgx-calendar__title-month {
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
}

.cgx-calendar__weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  margin-bottom: 4px;
}

.cgx-calendar.cgx-is-week-number .cgx-calendar__weekdays {
  grid-template-columns: 22px repeat(7, 1fr);
}

.cgx-calendar__weekday {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--cgx-color-text-3);
}

.cgx-calendar__body {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cgx-calendar__week {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}

.cgx-calendar.cgx-is-week-number .cgx-calendar__week {
  grid-template-columns: 22px repeat(7, 1fr);
}

.cgx-calendar__week-no {
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--cgx-font-mono);
  font-size: 10px;
  color: var(--cgx-color-text-3);
  opacity: 0.7;
}

.cgx-calendar__cell {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1 / 1;
  min-height: 32px;
  padding: 0;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  font-variant-numeric: tabular-nums;
  color: var(--cgx-color-text);
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-calendar__cell:hover:not(:disabled):not(.cgx-is-selected) {
  background: var(--cgx-color-surface-hover);
  border-color: var(--cgx-color-border);
}

.cgx-calendar__cell.cgx-is-other-month {
  color: var(--cgx-color-text-3);
  opacity: 0.55;
}

.cgx-calendar__cell.cgx-is-today {
  color: var(--cgx-color-primary);
  font-weight: 700;
}

.cgx-calendar__cell.cgx-is-today::after {
  content: '';
  position: absolute;
  bottom: 4px;
  width: 3px;
  height: 3px;
  background: var(--cgx-color-primary);
  border-radius: 50%;
}

.cgx-calendar__cell.cgx-is-selected {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary);
  font-weight: 600;
  box-shadow: 0 2px 8px -2px var(--cgx-color-primary-border);
}

.cgx-calendar__cell.cgx-is-selected::after {
  background: var(--cgx-color-text-inverse);
}

/* 选中格是深底，自定义标记（dateCellRender 输出）要跟着反过来，
 * 否则外面把标记设成主色时会和底色撞成一片、完全看不见 */
.cgx-calendar__cell.cgx-is-selected .cgx-calendar__day-extra {
  color: var(--cgx-color-text-inverse);
}

.cgx-calendar__cell.cgx-is-disabled {
  opacity: 0.32;
  cursor: not-allowed;
  text-decoration: line-through;
}

.cgx-calendar__cell:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px var(--cgx-color-primary-soft);
}

.cgx-calendar__day {
  line-height: 1;
}

.cgx-calendar__day-extra {
  font-size: 9px;
  color: var(--cgx-color-accent);
  line-height: 1;
  margin-top: 2px;
}

.cgx-calendar__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px dashed var(--cgx-color-border);
}

.cgx-calendar__today {
  padding: 3px 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  border: 1px solid var(--cgx-color-primary-border);
  border-radius: var(--cgx-radius-full);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-calendar__today:hover {
  background: color-mix(in srgb, var(--cgx-color-primary-soft) 60%, var(--cgx-color-primary));
}

.cgx-calendar__selected-text {
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}
</style>

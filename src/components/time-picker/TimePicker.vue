<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useFloating } from '../../composables/use-floating'
import { useClickOutside } from '../../composables/use-click-outside'
import { useEscapeKey } from '../../composables/use-overlay'
import { range } from '../../utils'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxTimePicker', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 'HH:mm' 或 'HH:mm:ss' */
    modelValue?: string
    /** 显示格式，同时决定是否显示秒 */
    format?: string
    placeholder?: string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    clearable?: boolean
    hourStep?: number
    minuteStep?: number
    secondStep?: number
    /** 时间范围限制，格式同 modelValue */
    minTime?: string
    maxTime?: string
    status?: 'default' | 'error'
    name?: string
    /** 可以直接在输入框里敲时间（如 9:5 / 0930），回车提交 */
    editable?: boolean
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
    editable: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
  (e: 'clear'): void
}>()

const { b, e, m, is, join } = useNamespace('time-picker')
const { locale } = useLocale()
/** 占位符没传时用文案包里的 */
const placeholder = computed(() => props.placeholder ?? locale.value.timePlaceholder)

const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const hourColRef = ref<HTMLElement | null>(null)
const minuteColRef = ref<HTMLElement | null>(null)
const secondColRef = ref<HTMLElement | null>(null)

const open = ref(false)
const focused = ref(false)

const pad = (n: number) => String(n).padStart(2, '0')

const showSecond = computed(() => props.format.includes('ss'))

/** 解析当前值 */
const parts = computed(() => {
  const v = props.modelValue
  if (!v) return null
  const seg = v.split(':')
  if (seg.length < 2) return null
  return {
    h: Number(seg[0]) || 0,
    m: Number(seg[1]) || 0,
    s: showSecond.value ? Number(seg[2]) || 0 : 0,
  }
})

/** 面板内暂存（点确定才提交） */
const draft = ref({ h: 0, m: 0, s: 0 })

const syncDraft = () => {
  const p = parts.value
  if (p) draft.value = { ...p }
  else {
    const now = new Date()
    draft.value = { h: now.getHours(), m: now.getMinutes(), s: now.getSeconds() }
  }
}

const hours = computed(() => range(0, 23, props.hourStep))
const minutes = computed(() => range(0, 59, props.minuteStep))
const seconds = computed(() => range(0, 59, props.secondStep))

const toText = (v: { h: number; m: number; s: number }) =>
  showSecond.value ? `${pad(v.h)}:${pad(v.m)}:${pad(v.s)}` : `${pad(v.h)}:${pad(v.m)}`

const display = computed(() => (props.modelValue ? props.modelValue : ''))

/** 输入框里的文本；正常状态与 modelValue 保持一致 */
const inputText = ref(props.modelValue ?? '')

watch(
  () => props.modelValue,
  (v) => {
    inputText.value = v ?? ''
  },
)

const isDisabledTime = (unit: 'h' | 'm' | 's', value: number) => {
  const min = props.minTime?.split(':').map(Number)
  const max = props.maxTime?.split(':').map(Number)
  const test = { h: draft.value.h, m: draft.value.m, s: draft.value.s }
  test[unit] = value
  const asNum = (v: number[]) => (v[0] ?? 0) * 3600 + (v[1] ?? 0) * 60 + (v[2] ?? 0)
  const cur = test.h * 3600 + test.m * 60 + test.s
  if (min && min.length >= 2 && cur < asNum(min)) return true
  if (max && max.length >= 2 && cur > asNum(max)) return true
  return false
}

const setOpen = (next: boolean) => {
  if (props.disabled || open.value === next) return
  open.value = next
  if (next) {
    syncDraft()
    nextTick(() => {
      floating.update()
      scrollToActive()
    })
  }
}

useClickOutside([triggerRef, panelRef], () => setOpen(false), () => open.value)
useEscapeKey(() => setOpen(false), () => open.value)

/** 把用户敲的文本解析成规范时间；解析不了 / 超出范围返回 null */
const parseTime = (text: string): string | null => {
  const raw = text.trim().replace(/：/g, ':')
  if (!raw) return null
  let seg: string[]
  if (raw.includes(':')) {
    seg = raw.split(':')
  } else if (/^\d{3,6}$/.test(raw)) {
    // 允许不敲冒号：930 / 0930 / 093000
    const padded = raw.padStart(raw.length <= 4 ? 4 : 6, '0')
    seg =
      raw.length <= 4
        ? [padded.slice(0, 2), padded.slice(2, 4)]
        : [padded.slice(0, 2), padded.slice(2, 4), padded.slice(4, 6)]
  } else {
    return null
  }
  if (seg.length < 2 || seg.length > 3) return null
  const nums = seg.map((s) => Number(s || 0))
  if (nums.some((n) => !Number.isInteger(n) || n < 0)) return null
  const [h, m, s = 0] = nums
  if (h > 23 || m > 59 || s > 59) return null
  const next = { h, m, s: showSecond.value ? s : 0 }
  const asNum = (v: number[]) => (v[0] ?? 0) * 3600 + (v[1] ?? 0) * 60 + (v[2] ?? 0)
  const cur = next.h * 3600 + next.m * 60 + next.s
  const min = props.minTime?.split(':').map(Number)
  const max = props.maxTime?.split(':').map(Number)
  if (min && min.length >= 2 && cur < asNum(min)) return null
  if (max && max.length >= 2 && cur > asNum(max)) return null
  return toText(next)
}

/** 回车 / 失焦时提交输入；解析不了就回滚成当前值 */
const commitInput = (close = false) => {
  const text = parseTime(inputText.value)
  if (text === null) {
    inputText.value = props.modelValue ?? ''
    if (close) setOpen(false)
    return
  }
  inputText.value = text
  const [h, m, s] = text.split(':').map(Number)
  draft.value = { h, m, s: s ?? 0 }
  if (text !== (props.modelValue ?? '')) {
    emit('update:modelValue', text)
    emit('change', text)
  }
  if (close) setOpen(false)
}

const floating = useFloating({
  reference: triggerRef,
  floating: panelRef,
  placement: 'bottom-start',
  visible: () => open.value,
  offset: 6,
})

const panelStyle = computed(() => floating.floatingStyle.value)

/** 把当前值滚到列中间 */
const ITEM_H = 30

const scrollToActive = () => {
  const map: Array<[HTMLElement | null, number[]]> = [
    [hourColRef.value, hours.value],
    [minuteColRef.value, minutes.value],
    [secondColRef.value, seconds.value],
  ]
  const targets = [draft.value.h, draft.value.m, draft.value.s]

  map.forEach(([el, list], i) => {
    if (!el) return
    const idx = list.indexOf(targets[i])
    if (idx < 0) return
    el.scrollTop = Math.max(0, idx * ITEM_H - el.clientHeight / 2 + ITEM_H / 2)
  })
}

const pick = (unit: 'h' | 'm' | 's', value: number) => {
  if (isDisabledTime(unit, value)) return
  draft.value = { ...draft.value, [unit]: value }
}

const confirm = () => {
  const text = toText(draft.value)
  emit('update:modelValue', text)
  emit('change', text)
  setOpen(false)
}

const clear = (event?: MouseEvent) => {
  event?.stopPropagation()
  emit('update:modelValue', '')
  emit('change', '')
  emit('clear')
}

const now = () => {
  const d = new Date()
  draft.value = { h: d.getHours(), m: d.getMinutes(), s: d.getSeconds() }
  scrollToActive()
}

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    m(`status-${props.status}`),
    is('open', open.value),
    is('focused', focused.value),
    is('disabled', props.disabled),
    is('placeholder', !props.modelValue),
  ),
)

const onFocus = () => {
  focused.value = true
}
const onBlur = () => {
  focused.value = false
  // 输了东西但没回车：失焦时也尝试提交一次，不合法就回滚
  if (props.editable && inputText.value !== (props.modelValue ?? '')) commitInput()
}

watch(
  () => props.modelValue,
  () => {
    if (!open.value) syncDraft()
  },
)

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
    :tabindex="disabled || editable ? -1 : 0"
    @click="setOpen(!open)"
    @focus="onFocus"
    @blur="onBlur"
    @keydown.enter.prevent="setOpen(!open)"
    @keydown.esc="setOpen(false)"
  >
    <CgxIcon name="clock" :size="15" :class="e('icon')" />
    <input
      v-if="editable"
      :class="e('input')"
      :value="inputText"
      :placeholder="placeholder"
      :disabled="disabled"
      type="text"
      inputmode="numeric"
      autocomplete="off"
      spellcheck="false"
      :aria-label="placeholder"
      @input="inputText = ($event.target as HTMLInputElement).value"
      @focus="onFocus"
      @blur="onBlur"
      @click.stop="setOpen(true)"
      @keydown.enter.prevent.stop="commitInput(true)"
      @keydown.down.prevent.stop="setOpen(true)"
    />
    <span v-else :class="e('value')">{{ display || placeholder }}</span>

    <button
      v-if="clearable && modelValue && !disabled"
      type="button"
      :class="e('clear')"
      :aria-label="locale.clear"
      tabindex="-1"
      @mousedown.prevent
      @click="clear"
    >
      <CgxIcon name="close" :size="11" :stroke-width="2.4" />
    </button>

    <input v-if="name" type="hidden" :name="name" :value="modelValue" />
  </div>

  <Teleport to="body">
    <transition name="cgx-zoom">
      <div v-if="open" ref="panelRef" :class="b('panel')" :style="panelStyle" @click.stop>
        <div :class="b('columns')">
          <div ref="hourColRef" :class="join(b('column'), 'cgx-scroll')">
            <button
              v-for="h in hours"
              :key="h"
              type="button"
              :class="join(b('cell'), is('active', draft.h === h), is('disabled', isDisabledTime('h', h)))"
              :disabled="isDisabledTime('h', h)"
              @click="pick('h', h)"
            >
              {{ pad(h) }}
            </button>
          </div>

          <div ref="minuteColRef" :class="join(b('column'), 'cgx-scroll')">
            <button
              v-for="mi in minutes"
              :key="mi"
              type="button"
              :class="join(b('cell'), is('active', draft.m === mi), is('disabled', isDisabledTime('m', mi)))"
              :disabled="isDisabledTime('m', mi)"
              @click="pick('m', mi)"
            >
              {{ pad(mi) }}
            </button>
          </div>

          <div v-if="showSecond" ref="secondColRef" :class="join(b('column'), 'cgx-scroll')">
            <button
              v-for="s in seconds"
              :key="s"
              type="button"
              :class="join(b('cell'), is('active', draft.s === s), is('disabled', isDisabledTime('s', s)))"
              :disabled="isDisabledTime('s', s)"
              @click="pick('s', s)"
            >
              {{ pad(s) }}
            </button>
          </div>
        </div>

        <footer :class="b('footer')">
          <button type="button" :class="b('link')" @click="now">{{ locale.now }}</button>
          <span :class="b('preview')">{{ toText(draft) }}</span>
          <button type="button" :class="join(b('confirm'))" @click="confirm">{{ locale.confirm }}</button>
        </footer>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-time-picker {
  --cgx-time-picker-border: var(--cgx-color-border);

  position: relative;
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
  border: 1px solid var(--cgx-time-picker-border);
  border-radius: var(--cgx-radius-md);
  cursor: pointer;
  outline: none;
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-time-picker:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-time-picker.cgx-is-open,
.cgx-time-picker.cgx-is-focused {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-time-picker.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.66;
  cursor: not-allowed;
}

.cgx-time-picker--status-error {
  --cgx-time-picker-border: var(--cgx-color-danger);
}

.cgx-time-picker__icon {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-time-picker.cgx-is-open .cgx-time-picker__icon {
  color: var(--cgx-color-primary);
}

.cgx-time-picker__value {
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-sm);
  font-variant-numeric: tabular-nums;
  color: var(--cgx-color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cgx-time-picker.cgx-is-placeholder .cgx-time-picker__value {
  font-family: var(--cgx-font-body);
  color: var(--cgx-color-text-3);
}

.cgx-time-picker__input {
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-sm);
  font-variant-numeric: tabular-nums;
  color: var(--cgx-color-text);
  background: transparent;
  border: 0;
  outline: none;
  cursor: pointer;
}

.cgx-time-picker__input::placeholder {
  font-family: var(--cgx-font-body);
  color: var(--cgx-color-text-3);
}

.cgx-time-picker.cgx-is-disabled .cgx-time-picker__input {
  cursor: not-allowed;
}

.cgx-time-picker__clear {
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

.cgx-time-picker__clear:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}

.cgx-time-picker--sm {
  min-height: var(--cgx-control-height-sm);
  padding: 0 8px;
}
.cgx-time-picker--lg {
  min-height: var(--cgx-control-height-lg);
  padding: 0 12px;
}

/* ---- 面板 ---- */
.cgx-time-picker__panel {
  z-index: var(--cgx-z-dropdown);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
  overflow: hidden;
}

.cgx-time-picker__columns {
  display: flex;
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-time-picker__column {
  width: 58px;
  height: 210px;
  padding: 4px;
  overflow-y: auto;
  scroll-snap-type: y proximity;
  border-right: 1px solid var(--cgx-color-border);
}

.cgx-time-picker__column:last-child {
  border-right: 0;
}

.cgx-time-picker__cell {
  display: block;
  width: 100%;
  height: 30px;
  padding: 0;
  margin: 0 0 1px;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-sm);
  font-variant-numeric: tabular-nums;
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  scroll-snap-align: center;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-time-picker__cell:hover:not(:disabled) {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-hover);
}

.cgx-time-picker__cell.cgx-is-active {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-primary);
  font-weight: 600;
}

.cgx-time-picker__cell.cgx-is-disabled {
  opacity: 0.32;
  cursor: not-allowed;
}

.cgx-time-picker__footer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 9px;
}

.cgx-time-picker__link {
  padding: 0;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-primary);
  background: transparent;
  border: 0;
  cursor: pointer;
}

.cgx-time-picker__link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.cgx-time-picker__preview {
  flex: 1;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-2);
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.cgx-time-picker__confirm {
  padding: 3px 12px;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-xs);
  letter-spacing: 0.04em;
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-primary);
  border: 0;
  border-radius: var(--cgx-radius-full);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-time-picker__confirm:hover {
  background: var(--cgx-color-primary-hover);
}
</style>

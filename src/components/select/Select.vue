<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useGlobalConfig, useMergedDisabled, useMergedSize } from '../config-provider/context'
import { useVirtualList } from '../../composables/use-virtual-list'
import { useFloating } from '../../composables/use-floating'
import { useClickOutside } from '../../composables/use-click-outside'
import { useEscapeKey } from '../../composables/use-overlay'
import CgxIcon from '../icon/Icon.vue'
import CgxTag from '../tag/Tag.vue'
import type { SelectOption, SelectValue } from './types'

defineOptions({ name: 'CgxSelect', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    modelValue?: SelectValue | SelectValue[] | null
    options?: SelectOption[]
    multiple?: boolean
    clearable?: boolean
    filterable?: boolean
    disabled?: boolean
    placeholder?: string
    size?: 'sm' | 'md' | 'lg'
    /** 多选时最多显示几个标签，其余折叠为 +N */
    maxTagCount?: number
    /** 下拉最大高度 */
    dropdownHeight?: number
    /** 超过多少条启用虚拟滚动 */
    virtualThreshold?: number
    /** 行高（虚拟滚动依赖固定行高） */
    itemHeight?: number
    /** 远程搜索：不做本地过滤，只抛 search 事件 */
    remote?: boolean
    loading?: boolean
    emptyText?: string
    status?: 'default' | 'error'
    name?: string
    /** 下拉最小宽度 */
    dropdownMinWidth?: number
  }>(),
  {
    options: () => [],
    maxTagCount: 3,
    dropdownHeight: 264,
    virtualThreshold: 40,
    itemHeight: 34,
    status: 'default',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: SelectValue | SelectValue[] | null): void
  (e: 'change', value: SelectValue | SelectValue[] | null, option: SelectOption | null): void
  (e: 'search', keyword: string): void
  (e: 'clear'): void
  (e: 'visible-change', visible: boolean): void
}>()

const { b, e, m, is, join } = useNamespace('select')

const triggerRef = ref<HTMLElement | null>(null)
const dropdownRef = ref<HTMLElement | null>(null)
const listRef = ref<HTMLElement | null>(null)
const searchRef = ref<HTMLInputElement | null>(null)

const open = ref(false)
const keyword = ref('')
const highlight = ref(-1)
const focused = ref(false)

const selectedValues = computed<SelectValue[]>(() => {
  const v = props.modelValue
  if (v === null || v === undefined || v === '') return []
  const arr = Array.isArray(v) ? v : [v]
  return arr.filter((x) => x !== null && x !== undefined && x !== '')
})

/** 找不到对应 option 时用值本身做兜底，避免多选下什么都不显示 */
const selectedOptions = computed<SelectOption[]>(() =>
  selectedValues.value.map(
    (v) => props.options.find((o) => o.value === v) ?? { label: String(v), value: v },
  ),
)

const filteredOptions = computed<SelectOption[]>(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw || props.remote) return props.options
  return props.options.filter(
    (o) =>
      o.label.toLowerCase().includes(kw) ||
      String(o.value).toLowerCase().includes(kw),
  )
})

const useVirtual = computed(
  () => filteredOptions.value.length > props.virtualThreshold && !keyword.value,
)

/** 虚拟滚动（固定行高，区间计算 O(1)） */
const virtual = useVirtualList(filteredOptions, {
  itemHeight: props.itemHeight,
  overscan: 6,
})

watch(listRef, (el) => {
  if (el) virtual.containerRef.value = el
})

const renderList = computed(() => {
  if (!useVirtual.value) {
    return filteredOptions.value.map((item, index) => ({ index, item, top: index * props.itemHeight }))
  }
  return virtual.visibleItems.value
})

const listHeight = computed(() =>
  Math.min(props.dropdownHeight, Math.max(filteredOptions.value.length, 1) * props.itemHeight),
)

/** 是否分组展示 */
const grouped = computed(() => filteredOptions.value.some((o) => !!o.group))

const groups = computed(() => {
  const map = new Map<string, SelectOption[]>()
  for (const opt of filteredOptions.value) {
    const key = opt.group ?? ''
    const arr = map.get(key)
    if (arr) arr.push(opt)
    else map.set(key, [opt])
  }
  return [...map.entries()].map(([name, items]) => ({ name, items }))
})

const floating = useFloating({
  reference: triggerRef,
  floating: dropdownRef,
  placement: 'bottom-start',
  visible: () => open.value,
  matchWidth: true,
  offset: 6,
})

const dropdownStyle = computed(() => ({
  ...floating.floatingStyle.value,
  minWidth: props.dropdownMinWidth ? `${props.dropdownMinWidth}px` : undefined,
}))

/** 全局 size / disabled / 文案：由 ConfigProvider 提供，组件自己传了优先 */
const { locale } = useGlobalConfig()
const size = useMergedSize(() => props.size)
const disabled = useMergedDisabled(() => props.disabled)
const placeholder = computed(() => props.placeholder ?? locale.value.selectPlaceholder)
const emptyText = computed(() => props.emptyText ?? locale.value.selectEmpty)

const setOpen = (next: boolean) => {
  if (disabled.value) return
  if (open.value === next) return
  open.value = next
  emit('visible-change', next)
  if (next) {
    highlight.value = filteredOptions.value.findIndex((o) =>
      selectedValues.value.includes(o.value),
    )
    nextTick(() => {
      floating.update()
      if (props.filterable) searchRef.value?.focus()
    })
  } else {
    keyword.value = ''
  }
}

const toggleOpen = () => setOpen(!open.value)

useClickOutside([triggerRef, dropdownRef], () => setOpen(false), () => open.value)
useEscapeKey(() => setOpen(false), () => open.value)

const isSelected = (value: SelectValue) => selectedValues.value.includes(value)

const commit = (option: SelectOption) => {
  if (option.disabled) return
  let next: SelectValue | SelectValue[] | null
  if (props.multiple) {
    const cur = selectedValues.value.slice()
    const idx = cur.indexOf(option.value)
    if (idx > -1) cur.splice(idx, 1)
    else cur.push(option.value)
    next = cur
  } else {
    next = option.value
  }
  emit('update:modelValue', next)
  emit('change', next, option)
  if (!props.multiple) setOpen(false)
}

const clear = (event?: MouseEvent) => {
  event?.stopPropagation()
  const next = props.multiple ? [] : null
  emit('update:modelValue', next)
  emit('change', next, null)
  emit('clear')
}

const removeTag = (value: SelectValue) => {
  if (disabled.value) return
  const next = selectedValues.value.filter((v) => v !== value)
  emit('update:modelValue', next)
  emit('change', next, null)
}

const onSearchInput = (event: Event) => {
  keyword.value = (event.target as HTMLInputElement).value
  emit('search', keyword.value)
  highlight.value = 0
}

const move = (delta: number) => {
  if (!filteredOptions.value.length) return
  const total = filteredOptions.value.length
  let next = highlight.value
  for (let i = 0; i < total; i++) {
    next = (next + delta + total) % total
    if (!filteredOptions.value[next]?.disabled) break
  }
  highlight.value = next
  if (useVirtual.value) virtual.scrollToIndex(next, 'auto')
}

const onKeydown = (event: KeyboardEvent) => {
  if (disabled.value) return
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (!open.value) setOpen(true)
      else move(1)
      break
    case 'ArrowUp':
      event.preventDefault()
      if (!open.value) setOpen(true)
      else move(-1)
      break
    case 'Enter': {
      if (!open.value) {
        setOpen(true)
        break
      }
      event.preventDefault()
      const opt = filteredOptions.value[highlight.value]
      if (opt) commit(opt)
      break
    }
    case 'Escape':
      if (open.value) {
        event.preventDefault()
        setOpen(false)
      }
      break
    case 'Backspace':
      if (props.multiple && !keyword.value && selectedValues.value.length) {
        removeTag(selectedValues.value[selectedValues.value.length - 1])
      }
      break
    case ' ':
      if (!props.filterable) {
        event.preventDefault()
        toggleOpen()
      }
      break
  }
}

const visibleTags = computed(() =>
  props.multiple && props.maxTagCount > 0
    ? selectedOptions.value.slice(0, props.maxTagCount)
    : selectedOptions.value,
)
const restCount = computed(() =>
  props.multiple ? Math.max(0, selectedOptions.value.length - visibleTags.value.length) : 0,
)

const displayLabel = computed(() => selectedOptions.value[0]?.label ?? '')
const hasValue = computed(() => selectedValues.value.length > 0)

const classes = computed(() =>
  join(
    b(),
    m(size.value),
    m(`status-${props.status}`),
    is('open', open.value),
    is('focused', focused.value),
    is('disabled', disabled.value),
    is('multiple', props.multiple),
    is('placeholder', !hasValue),
  ),
)

const onFocus = () => {
  focused.value = true
}
const onBlur = () => {
  focused.value = false
}
</script>

<template>
  <div
    v-bind="$attrs"
    ref="triggerRef"
    :class="classes"
    role="combobox"
    :aria-expanded="open"
    :aria-disabled="disabled || undefined"
    :aria-haspopup="'listbox'"
    :tabindex="disabled ? -1 : 0"
    @click="toggleOpen"
    @keydown="onKeydown"
    @focus="onFocus"
    @blur="onBlur"
  >
    <div :class="e('value')">
      <template v-if="multiple && hasValue">
        <CgxTag
          v-for="opt in visibleTags"
          :key="String(opt.value)"
          :class="e('tag')"
          size="sm"
          plain
          type="primary"
          :closable="!disabled"
          @close="removeTag(opt.value)"
        >
          {{ opt.label }}
        </CgxTag>
        <span v-if="restCount > 0" :class="e('rest')">+{{ restCount }}</span>
      </template>
      <template v-else-if="hasValue">{{ displayLabel }}</template>
      <span v-else :class="e('placeholder')">{{ placeholder }}</span>

      <input
        v-if="filterable"
        ref="searchRef"
        :class="e('search')"
        :value="keyword"
        :disabled="disabled"
        :aria-label="placeholder"
        @input="onSearchInput"
        @click.stop
        @keydown="onKeydown"
      />
    </div>

    <span :class="e('suffix')">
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
      <CgxIcon
        :class="join(e('arrow'), is('open', open) && 'cgx-is-open')"
        name="chevron-down"
        :size="14"
        :stroke-width="1.8"
      />
    </span>

    <input v-if="name" type="hidden" :name="name" :value="String(modelValue ?? '')" />
  </div>

  <Teleport to="body">
    <transition name="cgx-zoom">
      <div
        v-if="open"
        ref="dropdownRef"
        :class="join(b('dropdown'), m(size))"
        :style="dropdownStyle"
        role="listbox"
        :aria-multiselectable="multiple || undefined"
      >
        <div
          v-if="loading"
          :class="b('dropdown-loading')"
        >
          <span :class="b('spinner')" aria-hidden="true" />
          {{ locale.loading }}
        </div>

        <div
          v-else-if="!filteredOptions.length"
          :class="b('dropdown-empty')"
        >
          {{ emptyText }}
        </div>

        <template v-else-if="grouped && !useVirtual">
          <div v-for="g in groups" :key="g.name" :class="b('group')">
            <div v-if="g.name" :class="b('group-title')">{{ g.name }}</div>
            <div
              v-for="opt in g.items"
              :key="String(opt.value)"
              :class="
                join(
                  b('option'),
                  is('selected', isSelected(opt.value)),
                  is('disabled', opt.disabled),
                )
              "
              role="option"
              :aria-selected="isSelected(opt.value)"
              @click.stop="commit(opt)"
            >
              <span :class="b('option-label')">{{ opt.label }}</span>
              <CgxIcon
                v-if="isSelected(opt.value)"
                :class="b('option-check')"
                name="check"
                :size="13"
                :stroke-width="2.4"
              />
            </div>
          </div>
        </template>

        <div
          v-else
          ref="listRef"
          :class="join(b('list'), 'cgx-scroll')"
          :style="{
            maxHeight: `${dropdownHeight}px`,
            ...(useVirtual ? { height: `${listHeight}px` } : {}),
          }"
          @scroll="virtual.onScroll"
        >
          <div
            v-if="useVirtual"
            :class="b('spacer')"
            :style="{ height: `${virtual.totalHeight.value}px` }"
          >
            <div
              v-for="row in renderList"
              :key="String(row.item.value)"
              :class="
                join(
                  b('option'),
                  b('option--virtual'),
                  is('selected', isSelected(row.item.value)),
                  is('highlight', row.index === highlight),
                  is('disabled', row.item.disabled),
                )
              "
              :style="{ transform: `translateY(${row.top}px)`, height: `${itemHeight}px` }"
              role="option"
              :aria-selected="isSelected(row.item.value)"
              @click.stop="commit(row.item)"
              @mouseenter="highlight = row.index"
            >
              <span :class="b('option-label')">{{ row.item.label }}</span>
              <span v-if="row.item.description" :class="b('option-desc')">
                {{ row.item.description }}
              </span>
              <CgxIcon
                v-if="isSelected(row.item.value)"
                :class="b('option-check')"
                name="check"
                :size="13"
                :stroke-width="2.4"
              />
            </div>
          </div>

          <template v-else>
            <div
              v-for="row in renderList"
              :key="String(row.item.value)"
              :class="
                join(
                  b('option'),
                  is('selected', isSelected(row.item.value)),
                  is('highlight', row.index === highlight),
                  is('disabled', row.item.disabled),
                )
              "
              role="option"
              :aria-selected="isSelected(row.item.value)"
              @click.stop="commit(row.item)"
              @mouseenter="highlight = row.index"
            >
              <span :class="b('option-label')">{{ row.item.label }}</span>
              <span v-if="row.item.description" :class="b('option-desc')">
                {{ row.item.description }}
              </span>
              <CgxIcon
                v-if="isSelected(row.item.value)"
                :class="b('option-check')"
                name="check"
                :size="13"
                :stroke-width="2.4"
              />
            </div>
          </template>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-select {
  --cgx-select-border: var(--cgx-color-border);

  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: var(--cgx-control-height-md);
  padding: 4px 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-select-border);
  border-radius: var(--cgx-radius-md);
  cursor: pointer;
  outline: none;
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-select:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-select.cgx-is-open,
.cgx-select.cgx-is-focused {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-select.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.68;
  cursor: not-allowed;
}

.cgx-select--status-error {
  --cgx-select-border: var(--cgx-color-danger);
}

.cgx-select__value {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  flex: 1;
  min-width: 0;
}

.cgx-select__placeholder {
  color: var(--cgx-color-text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cgx-select__rest {
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.cgx-select__search {
  flex: 1;
  min-width: 40px;
  padding: 0;
  font-family: inherit;
  font-size: inherit;
  color: inherit;
  background: transparent;
  border: 0;
  outline: none;
}

.cgx-select__suffix {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-select__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface-2);
  border: 0;
  border-radius: 50%;
  cursor: pointer;
}

.cgx-select__clear:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}

.cgx-select__arrow {
  transition: transform var(--cgx-duration) var(--cgx-ease);
}

.cgx-select__arrow.cgx-is-open {
  transform: rotate(180deg);
}

.cgx-select--sm {
  min-height: var(--cgx-control-height-sm);
  padding: 2px 8px;
  font-size: var(--cgx-font-size-sm);
}

.cgx-select--lg {
  min-height: var(--cgx-control-height-lg);
  padding: 6px 12px;
  font-size: var(--cgx-font-size-lg);
}

/* ---- 下拉面板 ---- */
.cgx-select__dropdown {
  z-index: var(--cgx-z-dropdown);
  padding: 5px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
  overflow: hidden;
}

.cgx-select__list {
  position: relative;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.cgx-select__spacer {
  position: relative;
  width: 100%;
}

.cgx-select__option {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
  border-radius: var(--cgx-radius-sm);
  color: var(--cgx-color-text);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-select__option--virtual {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}

.cgx-select__list .cgx-select__option:not(.cgx-select__option--virtual) {
  min-height: 34px;
}

.cgx-select__option.cgx-is-highlight {
  background: var(--cgx-color-surface-hover);
}

.cgx-select__option.cgx-is-selected {
  color: var(--cgx-color-primary);
  font-weight: 600;
  background: var(--cgx-color-primary-soft);
}

.cgx-select__option.cgx-is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cgx-select__option-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-select__option-desc {
  flex: none;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.cgx-select__option-check {
  flex: none;
  color: var(--cgx-color-primary);
}

.cgx-select__group-title {
  padding: 8px 10px 4px;
  font-size: var(--cgx-font-size-xs);
  letter-spacing: 0.1em;
  color: var(--cgx-color-text-3);
}

.cgx-select__dropdown-empty,
.cgx-select__dropdown-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px 12px;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
}

.cgx-select__spinner {
  width: 12px;
  height: 12px;
  border: 1.6px solid var(--cgx-color-border-strong);
  border-top-color: var(--cgx-color-primary);
  border-radius: 50%;
  animation: cgx-select-spin 0.7s linear infinite;
}

@keyframes cgx-select-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

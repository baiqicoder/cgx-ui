<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useFloating } from '../../composables/use-floating'
import { useClickOutside } from '../../composables/use-click-outside'
import { useEscapeKey } from '../../composables/use-overlay'
import { addUnit } from '../../utils'
import CgxIcon from '../icon/Icon.vue'
import type { CascaderOption, CascaderValue } from './types'

defineOptions({ name: 'CgxCascader', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    options: CascaderOption[]
    /** 完整路径的值数组（v-model） */
    modelValue?: CascaderValue[]
    placeholder?: string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    clearable?: boolean
    /** 路径分隔符 */
    separator?: string
    /** 每列高度 */
    columnHeight?: number
    /** 选中任意层级即提交（不必选到叶子） */
    changeOnSelect?: boolean
    /** 可搜索（按 label 模糊匹配，展示完整路径） */
    filterable?: boolean
    emptyText?: string
    status?: 'default' | 'error'
    name?: string
  }>(),
  {
    placeholder: undefined,
    size: 'md',
    clearable: true,
    separator: ' / ',
    columnHeight: 208,
    changeOnSelect: false,
    filterable: false,
    emptyText: undefined,
    status: 'default',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', values: CascaderValue[]): void
  (e: 'change', values: CascaderValue[], nodes: CascaderOption[]): void
  (e: 'clear'): void
}>()

const { b, e, m, is, join } = useNamespace('cascader')
const { locale } = useLocale()
/** 占位符 / 空态文案没传时用文案包里的 */
const placeholder = computed(() => props.placeholder ?? locale.value.selectPlaceholder)
const emptyText = computed(() => props.emptyText ?? locale.value.selectEmpty)

const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const searchRef = ref<HTMLInputElement | null>(null)

const open = ref(false)
const focused = ref(false)
const keyword = ref('')
/** 每一列当前高亮的索引，长度 = 已展开层数 */
const hoverPath = ref<number[]>([])

const selectedValues = computed<CascaderValue[]>(() => props.modelValue ?? [])

/** 从值数组反推出每一层的索引 */
const indexesFromValues = (): number[] => {
  const out: number[] = []
  let level = props.options
  for (const value of selectedValues.value) {
    const idx = level.findIndex((o) => o.value === value)
    if (idx < 0) break
    out.push(idx)
    level = level[idx].children ?? []
  }
  return out
}

/** 从值数组取节点路径 */
const selectedNodes = computed<CascaderOption[]>(() => {
  const out: CascaderOption[] = []
  let level = props.options
  for (const value of selectedValues.value) {
    const node = level.find((o) => o.value === value)
    if (!node) break
    out.push(node)
    level = node.children ?? []
  }
  return out
})

const displayLabel = computed(() =>
  selectedNodes.value.map((n) => n.label).join(props.separator),
)

const hasValue = computed(() => selectedNodes.value.length > 0)

/** 当前展开的列：第 i 列由 hoverPath[0..i-1] 决定 */
const columns = computed<CascaderOption[][]>(() => {
  const out: CascaderOption[][] = [props.options]
  let level = props.options
  for (const idx of hoverPath.value) {
    const node = level[idx]
    if (!node?.children?.length) break
    level = node.children
    out.push(level)
  }
  return out
})

/** 搜索模式下的扁平结果（带完整路径） */
interface FlatHit {
  nodes: CascaderOption[]
  values: CascaderValue[]
  path: string
}

const flatHits = computed<FlatHit[]>(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return []
  const out: FlatHit[] = []
  const walk = (nodes: CascaderOption[], trail: CascaderOption[]) => {
    for (const node of nodes) {
      const path = [...trail, node]
      if (node.label.toLowerCase().includes(kw) && (!node.children?.length || props.changeOnSelect)) {
        out.push({
          nodes: path,
          values: path.map((n) => n.value),
          path: path.map((n) => n.label).join(props.separator),
        })
      }
      if (node.children?.length) walk(node.children, path)
    }
  }
  walk(props.options, [])
  return out.slice(0, 60)
})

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
  if (next) {
    hoverPath.value = indexesFromValues()
    keyword.value = ''
    nextTick(() => {
      floating.update()
      if (props.filterable) searchRef.value?.focus()
    })
  }
}

useClickOutside([triggerRef, panelRef], () => setOpen(false), () => open.value)
useEscapeKey(() => setOpen(false), () => open.value)

const commit = (nodes: CascaderOption[]) => {
  const values = nodes.map((n) => n.value)
  emit('update:modelValue', values)
  emit('change', values, nodes)
  setOpen(false)
}

const onOptionClick = (level: number, index: number) => {
  const option = columns.value[level]?.[index]
  if (!option || option.disabled) return

  const nextPath = [...hoverPath.value.slice(0, level), index]
  hoverPath.value = nextPath

  const nodes: CascaderOption[] = []
  let list = props.options
  for (const i of nextPath) {
    const node = list[i]
    if (!node) break
    nodes.push(node)
    list = node.children ?? []
  }

  const hasChildren = !!option.children?.length && !option.isLeaf
  if (!hasChildren) {
    commit(nodes)
  } else if (props.changeOnSelect) {
    emit('update:modelValue', nodes.map((n) => n.value))
    emit('change', nodes.map((n) => n.value), nodes)
  }
}

const onHover = (level: number, index: number) => {
  // 只在没有更深的展开时更新高亮，避免闪烁
  if (hoverPath.value.length > level + 1) return
  const next = [...hoverPath.value.slice(0, level), index]
  hoverPath.value = next
}

const isSelected = (level: number, index: number) => {
  const node = columns.value[level]?.[index]
  if (!node) return false
  const values = selectedValues.value
  if (values.length <= level) return false
  return values[level] === node.value
}

const isHovered = (level: number, index: number) => hoverPath.value[level] === index

/* ---------------- 键盘导航 ---------------- */

/** 当前高亮所在的层（hoverPath 的最后一层） */
const activeLevel = () => Math.max(0, hoverPath.value.length - 1)

/** 搜索模式下列表被搜索结果接管，方向键不参与 */
const searchMode = () => props.filterable && !!keyword.value.trim()

const moveHighlight = (delta: 1 | -1) => {
  const level = activeLevel()
  const column = columns.value[level] ?? []
  if (!column.length) return
  let index = hoverPath.value[level] ?? (delta === 1 ? -1 : 0)
  for (let step = 0; step < column.length; step++) {
    index = (index + delta + column.length) % column.length
    if (!column[index]?.disabled) break
  }
  hoverPath.value = [...hoverPath.value.slice(0, level), index]
}

/** 跳到当前列的首 / 尾（跳过 disabled） */
const jumpEdge = (edge: 'first' | 'last') => {
  const level = activeLevel()
  const column = columns.value[level] ?? []
  const indexes = column.map((_, i) => i).filter((i) => !column[i].disabled)
  if (!indexes.length) return
  const index = edge === 'first' ? indexes[0] : indexes[indexes.length - 1]
  hoverPath.value = [...hoverPath.value.slice(0, level), index]
}

/** →：展开当前高亮项的子列，高亮第一个可选子项 */
const enterColumn = () => {
  const level = activeLevel()
  const index = hoverPath.value[level]
  const option = columns.value[level]?.[index]
  if (!option || option.disabled) return
  if (!option.children?.length || option.isLeaf) return
  const first = option.children.findIndex((c) => !c.disabled)
  hoverPath.value = [...hoverPath.value.slice(0, level + 1), first < 0 ? 0 : first]
}

/** ←：退回上一列 */
const leaveColumn = () => {
  if (hoverPath.value.length <= 1) return
  hoverPath.value = hoverPath.value.slice(0, -1)
}

const confirmHighlight = () => {
  const level = activeLevel()
  const index = hoverPath.value[level]
  if (index === undefined) return
  onOptionClick(level, index)
}

const onKeyDown = (event: KeyboardEvent) => {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault()
      if (!open.value) setOpen(true)
      else if (!searchMode()) moveHighlight(1)
      break
    case 'ArrowUp':
      event.preventDefault()
      if (open.value && !searchMode()) moveHighlight(-1)
      break
    case 'ArrowRight':
      if (open.value && !searchMode()) {
        event.preventDefault()
        enterColumn()
      }
      break
    case 'ArrowLeft':
      if (open.value && !searchMode()) {
        event.preventDefault()
        leaveColumn()
      }
      break
    case 'Home':
      if (open.value && !searchMode()) {
        event.preventDefault()
        jumpEdge('first')
      }
      break
    case 'End':
      if (open.value && !searchMode()) {
        event.preventDefault()
        jumpEdge('last')
      }
      break
    case 'Enter':
      event.preventDefault()
      if (!open.value) setOpen(true)
      else if (!searchMode() && hoverPath.value.length) confirmHighlight()
      break
  }
}

const clear = (event?: MouseEvent) => {
  event?.stopPropagation()
  emit('update:modelValue', [])
  emit('change', [], [])
  emit('clear')
}

const pickHit = (hit: FlatHit) => {
  commit(hit.nodes)
}

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    m(`status-${props.status}`),
    is('open', open.value),
    is('focused', focused.value),
    is('disabled', props.disabled),
    is('placeholder', !hasValue),
  ),
)

const columnStyle = computed(() => ({ height: addUnit(props.columnHeight) }))

const onFocus = () => {
  focused.value = true
}
const onBlur = () => {
  focused.value = false
}

watch(open, (v) => {
  if (!v) keyword.value = ''
})

defineExpose({ open: () => setOpen(true), close: () => setOpen(false) })
</script>

<template>
  <div
    v-bind="$attrs"
    ref="triggerRef"
    :class="classes"
    role="combobox"
    aria-haspopup="listbox"
    :aria-expanded="open"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : 0"
    @click="setOpen(!open)"
    @focus="onFocus"
    @blur="onBlur"
    @keydown="onKeyDown"
    @keydown.esc="setOpen(false)"
  >
    <span :class="e('value')">
      <template v-if="hasValue">
        <span
          v-for="(node, i) in selectedNodes"
          :key="String(node.value)"
          :class="e('segment')"
        >
          {{ node.label }}
          <span v-if="i < selectedNodes.length - 1" :class="e('separator')">{{ separator }}</span>
        </span>
      </template>
      <span v-else :class="e('placeholder')">{{ placeholder }}</span>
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

    <CgxIcon
      :class="join(e('arrow'), is('open', open) && 'cgx-is-open')"
      name="chevron-down"
      :size="14"
      :stroke-width="1.8"
    />

    <input v-if="name" type="hidden" :name="name" :value="selectedValues.join(',')" />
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
        <div v-if="filterable" :class="b('search')">
          <CgxIcon name="search" :size="14" :class="b('search-icon')" />
          <input
            ref="searchRef"
            :class="b('search-input')"
            :value="keyword"
            :placeholder="locale.filterPlaceholder"
            :aria-label="locale.search"
            @input="keyword = ($event.target as HTMLInputElement).value"
            @keydown.esc="setOpen(false)"
          />
        </div>

        <div v-if="filterable && keyword" :class="b('hits')">
          <div v-if="!flatHits.length" :class="b('empty')">{{ emptyText }}</div>
          <button
            v-for="hit in flatHits"
            :key="hit.values.join('/')"
            type="button"
            :class="
              join(b('hit'), is('selected', hit.values.join('/') === selectedValues.join('/')))
            "
            @click="pickHit(hit)"
          >
            <span :class="b('hit-path')">{{ hit.path }}</span>
            <CgxIcon
              v-if="hit.values.join('/') === selectedValues.join('/')"
              name="check"
              :size="12"
              :stroke-width="2.4"
            />
          </button>
        </div>

        <div v-else :class="b('columns')">
          <div
            v-for="(column, level) in columns"
            :key="level"
            :class="join(b('column'), 'cgx-scroll')"
            :style="columnStyle"
            role="listbox"
          >
            <div v-if="!column.length" :class="b('empty')">{{ emptyText }}</div>
            <button
              v-for="(option, index) in column"
              :key="String(option.value)"
              type="button"
              :class="
                join(
                  b('option'),
                  is('hovered', isHovered(level, index)),
                  is('selected', isSelected(level, index)),
                  is('disabled', option.disabled),
                )
              "
              role="option"
              :aria-selected="isSelected(level, index)"
              :disabled="option.disabled"
              @click="onOptionClick(level, index)"
              @mouseenter="onHover(level, index)"
            >
              <span :class="b('option-label')">{{ option.label }}</span>
              <CgxIcon
                v-if="isSelected(level, index) && !option.children?.length"
                name="check"
                :size="12"
                :stroke-width="2.4"
                :class="b('option-check')"
              />
              <CgxIcon
                v-else-if="option.children?.length"
                name="chevron-right"
                :size="11"
                :stroke-width="2"
                :class="b('option-arrow')"
              />
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-cascader {
  --cgx-cascader-border: var(--cgx-color-border);

  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: var(--cgx-control-height-md);
  padding: 0 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-cascader-border);
  border-radius: var(--cgx-radius-md);
  cursor: pointer;
  outline: none;
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-cascader:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-cascader.cgx-is-open,
.cgx-cascader.cgx-is-focused {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-cascader.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.66;
  cursor: not-allowed;
}

.cgx-cascader--status-error {
  --cgx-cascader-border: var(--cgx-color-danger);
}

.cgx-cascader__value {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 7px 0;
  overflow: hidden;
}

.cgx-cascader__segment {
  white-space: nowrap;
}

.cgx-cascader__separator {
  color: var(--cgx-color-text-3);
}

.cgx-cascader__placeholder {
  color: var(--cgx-color-text-3);
}

.cgx-cascader__clear {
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

.cgx-cascader__clear:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}

.cgx-cascader__arrow {
  flex: none;
  color: var(--cgx-color-text-3);
  transition: transform var(--cgx-duration) var(--cgx-ease);
}

.cgx-cascader__arrow.cgx-is-open {
  transform: rotate(180deg);
}

.cgx-cascader--sm {
  min-height: var(--cgx-control-height-sm);
  padding: 0 8px;
  font-size: var(--cgx-font-size-sm);
}

.cgx-cascader--lg {
  min-height: var(--cgx-control-height-lg);
  padding: 0 12px;
  font-size: var(--cgx-font-size-lg);
}

/* ---- 面板 ---- */
.cgx-cascader__panel {
  z-index: var(--cgx-z-dropdown);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
  overflow: hidden;
}

.cgx-cascader__columns {
  display: flex;
  align-items: stretch;
}

.cgx-cascader__column {
  width: 168px;
  padding: 4px;
  overflow-y: auto;
  border-right: 1px solid var(--cgx-color-border);
}

.cgx-cascader__column:last-child {
  border-right: 0;
}

.cgx-cascader__option {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: 32px;
  padding: 0 9px;
  margin: 0;
  font-family: inherit;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-2);
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-cascader__option.cgx-is-hovered {
  background: var(--cgx-color-surface-hover);
  color: var(--cgx-color-text);
}

.cgx-cascader__option.cgx-is-selected {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  font-weight: 600;
}

.cgx-cascader__option.cgx-is-disabled {
  opacity: 0.42;
  cursor: not-allowed;
}

.cgx-cascader__option-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-cascader__option-check {
  flex: none;
  color: var(--cgx-color-primary);
}

.cgx-cascader__option-arrow {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-cascader__empty {
  padding: 22px 12px;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
  text-align: center;
}

/* ---- 搜索 ---- */
.cgx-cascader__search {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-cascader__search-icon {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-cascader__search-input {
  flex: 1;
  min-width: 0;
  padding: 0;
  font-family: inherit;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text);
  background: transparent;
  border: 0;
  outline: none;
}

.cgx-cascader__hits {
  max-height: 232px;
  overflow-y: auto;
  padding: 4px;
}

.cgx-cascader__hit {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 32px;
  padding: 0 9px;
  font-family: inherit;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-2);
  text-align: left;
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
}

.cgx-cascader__hit:hover {
  background: var(--cgx-color-surface-hover);
  color: var(--cgx-color-text);
}

.cgx-cascader__hit.cgx-is-selected {
  color: var(--cgx-color-primary);
  font-weight: 600;
}

.cgx-cascader__hit-path {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

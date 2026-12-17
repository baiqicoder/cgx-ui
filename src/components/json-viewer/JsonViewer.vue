<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useVirtualList } from '../../composables/use-virtual-list'
import { addUnit } from '../../utils'
import CgxIcon from '../icon/Icon.vue'
import type { JsonRow, JsonValueType } from './types'

defineOptions({ name: 'CgxJsonViewer' })

const props = withDefaults(
  defineProps<{
    /** 直接传对象 / 数组 */
    data?: unknown
    /** 或者传 JSON 字符串 */
    json?: string
    /** 根节点显示的名字 */
    rootName?: string
    /** 默认展开到第几层（0 只显示根） */
    deep?: number
    /** 每层缩进 px */
    indent?: number
    /** 显示顶部工具栏 */
    showToolbar?: boolean
    /** 点击键名复制路径 */
    copyable?: boolean
    bordered?: boolean
    theme?: 'light' | 'dark'
    /** 内容区最大高度，超出滚动 */
    maxHeight?: number | string
    /** 高亮关键字（不区分大小写） */
    highlight?: string
    /** 键名排序 */
    sortKeys?: boolean
    /** 行高紧凑一点 */
    compact?: boolean
    /** 可见行数超过这个值（且给了 maxHeight）时启用虚拟滚动，0 = 不启用 */
    virtualThreshold?: number
  }>(),
  {
    rootName: 'root',
    deep: 2,
    indent: 16,
    showToolbar: true,
    copyable: true,
    bordered: true,
    theme: 'light',
    highlight: '',
    sortKeys: false,
    compact: false,
    virtualThreshold: 300,
  },
)

const emit = defineEmits<{
  (e: 'copy', path: string, value: unknown): void
  (e: 'error', error: unknown): void
  (e: 'node-click', row: JsonRow): void
}>()

const { b, e, m, is, join } = useNamespace('json-viewer')
const { locale, t } = useLocale()

/* ---------------- 解析 ---------------- */

const parsed = computed<{ ok: boolean; value: unknown; error?: unknown }>(() => {
  if (props.data !== undefined) return { ok: true, value: props.data }
  const text = (props.json ?? '').trim()
  if (!text) return { ok: true, value: null }
  try {
    return { ok: true, value: JSON.parse(text) }
  } catch (error) {
    return { ok: false, value: null, error }
  }
})

watch(
  () => parsed.value,
  (next) => {
    if (!next.ok) emit('error', next.error)
  },
  { immediate: true },
)

/* ---------------- 类型工具 ---------------- */

const typeOf = (value: unknown): JsonValueType => {
  if (value === null || value === undefined) return 'null'
  if (Array.isArray(value)) return 'array'
  switch (typeof value) {
    case 'object':
      return 'object'
    case 'number':
      return 'number'
    case 'boolean':
      return 'boolean'
    default:
      return 'string'
  }
}

const isContainer = (type: JsonValueType) => type === 'object' || type === 'array'

const entriesOf = (value: unknown, type: JsonValueType): Array<[string, unknown]> => {
  if (type === 'array') return (value as unknown[]).map((item, index) => [String(index), item])
  if (type !== 'object') return []
  const keys = Object.keys(value as Record<string, unknown>)
  if (props.sortKeys) keys.sort()
  return keys.map((key) => [key, (value as Record<string, unknown>)[key]])
}

const isPlainKey = (key: string) => /^[A-Za-z_$][\w$]*$/.test(key)

const childPath = (path: string, key: string, parentType: JsonValueType) =>
  parentType === 'array' ? `${path}[${key}]` : isPlainKey(key) ? `${path}.${key}` : `${path}["${key}"]`

const formatScalar = (value: unknown, type: JsonValueType): string => {
  if (type === 'string') return `"${String(value)}"`
  if (type === 'null') return 'null'
  return String(value)
}

/* ---------------- 折叠状态 ---------------- */

const collapsed = ref<Set<string>>(new Set())

const computeDefaultCollapsed = (): Set<string> => {
  const out = new Set<string>()
  const walk = (value: unknown, path: string, depth: number) => {
    const type = typeOf(value)
    if (!isContainer(type)) return
    if (depth >= props.deep) out.add(path)
    for (const [key, child] of entriesOf(value, type)) {
      walk(child, childPath(path, key, type), depth + 1)
    }
  }
  walk(parsed.value.value, props.rootName, 0)
  return out
}

watch(
  [() => parsed.value, () => props.deep, () => props.sortKeys, () => props.rootName],
  () => {
    collapsed.value = computeDefaultCollapsed()
  },
  { immediate: true },
)

/* ---------------- 拍平成行 ---------------- */

const rows = computed<JsonRow[]>(() => {
  const out: JsonRow[] = []
  const walk = (value: unknown, key: string, path: string, depth: number, last: boolean) => {
    const type = typeOf(value)
    const expandable = isContainer(type)
    const entries = expandable ? entriesOf(value, type) : []
    const expanded = expandable && !collapsed.value.has(path)
    out.push({
      path,
      key,
      depth,
      type,
      expandable,
      expanded,
      count: entries.length,
      last,
      value: expandable ? (type === 'array' ? '[]' : '{}') : formatScalar(value, type),
      raw: value,
    })
    if (!expanded) return
    entries.forEach(([childKey, childValue], index) => {
      walk(childValue, childKey, childPath(path, childKey, type), depth + 1, index === entries.length - 1)
    })
  }
  walk(parsed.value.value, props.rootName, props.rootName, 0, true)
  return out
})

/* ---------------- 统计 ---------------- */

const stats = computed(() => {
  let nodes = 0
  let maxDepth = 0
  let bytes = 0
  const walk = (value: unknown, depth: number) => {
    nodes += 1
    if (depth > maxDepth) maxDepth = depth
    const type = typeOf(value)
    if (!isContainer(type)) return
    for (const [, child] of entriesOf(value, type)) walk(child, depth + 1)
  }
  walk(parsed.value.value, 0)
  try {
    bytes = JSON.stringify(parsed.value.value)?.length ?? 0
  } catch {
    bytes = 0
  }
  return { nodes, maxDepth, bytes }
})

const metaText = computed(() => {
  if (!parsed.value.ok) return locale.value.jsonParseError
  const size = stats.value.bytes >= 1024 ? `${(stats.value.bytes / 1024).toFixed(1)} KB` : `${stats.value.bytes} B`
  return t(locale.value.jsonSummary, {
      nodes: stats.value.nodes,
      depth: stats.value.maxDepth + 1,
      size,
    })
})

/* ---------------- 交互 ---------------- */

const toggle = (row: JsonRow) => {
  if (!row.expandable) return
  const next = new Set(collapsed.value)
  if (next.has(row.path)) next.delete(row.path)
  else next.add(row.path)
  collapsed.value = next
}

const expandAll = () => {
  collapsed.value = new Set()
}

const collapseAll = () => {
  const out = new Set<string>()
  for (const row of rows.value) {
    if (row.expandable && row.depth > 0) out.add(row.path)
  }
  collapsed.value = out
}

/** 按路径展开 / 折叠单个节点，path 不存在时忽略 */
const setExpanded = (path: string, expanded: boolean) => {
  const next = new Set(collapsed.value)
  if (expanded) next.delete(path)
  else next.add(path)
  collapsed.value = next
}

defineExpose({
  expandAll,
  collapseAll,
  setExpanded,
  toggle,
  /** 当前拍平后的可见行 */
  rows,
  /** 解析结果 { ok, value, error } */
  parsed,
})

const copyText = (text: string): boolean => {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {})
    return true
  }
  if (typeof document === 'undefined') return false
  const ta = document.createElement('textarea')
  ta.value = text
  ta.style.position = 'fixed'
  ta.style.top = '-9999px'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  document.body.removeChild(ta)
  return ok
}

const copyPath = (row: JsonRow) => {
  if (!props.copyable) return
  copyText(row.path)
  emit('copy', row.path, row.raw)
}

const copyAll = () => {
  let text = ''
  try {
    text = JSON.stringify(parsed.value.value, null, 2) ?? ''
  } catch {
    text = ''
  }
  if (!text) return
  copyText(text)
  emit('copy', props.rootName, parsed.value.value)
}

const onRowClick = (row: JsonRow) => {
  emit('node-click', row)
}

/* ---------------- 高亮 ---------------- */

const segments = (text: string): Array<{ text: string; hit: boolean }> => {
  const needle = props.highlight.trim()
  if (!needle) return [{ text, hit: false }]
  const out: Array<{ text: string; hit: boolean }> = []
  const lower = text.toLowerCase()
  const target = needle.toLowerCase()
  let index = 0
  while (index < text.length) {
    const found = lower.indexOf(target, index)
    if (found < 0) {
      out.push({ text: text.slice(index), hit: false })
      break
    }
    if (found > index) out.push({ text: text.slice(index, found), hit: false })
    out.push({ text: text.slice(found, found + needle.length), hit: true })
    index = found + needle.length
  }
  return out
}

/* ---------------- 样式 ---------------- */

const classes = computed(() =>
  join(
    b(),
    m(props.theme),
    is('bordered', props.bordered),
    is('compact', props.compact),
    is('error', !parsed.value.ok),
  ),
)

const bodyStyle = computed(() => ({ maxHeight: addUnit(props.maxHeight) }))

const rowStyle = (row: JsonRow) => ({ paddingLeft: `${row.depth * props.indent}px` })

/* ---------------- 虚拟滚动 ---------------- */

/** 行高：紧凑模式 18px，普通 22px（与 CSS 里的 min-height 对齐） */
const rowHeight = () => (props.compact ? 18 : 22)

const {
  containerRef: bodyRef,
  onScroll: onBodyScroll,
  visibleItems,
  totalHeight,
  offsetY,
} = useVirtualList<JsonRow>(() => rows.value, { itemHeight: rowHeight, overscan: 6 })

/**
 * 只有「给了 maxHeight（才有独立滚动容器）」且行数超过阈值时才启用。
 * 没给 maxHeight 时容器高度不确定，虚拟滚动反而会算错可视区，所以走普通渲染。
 */
const virtualEnabled = computed(
  () => props.maxHeight !== undefined && rows.value.length > props.virtualThreshold,
)

const displayRows = computed<JsonRow[]>(() =>
  virtualEnabled.value ? visibleItems.value.map((v) => v.item) : rows.value,
)

/** 下方占位：总高 - 已滚过的 - 当前渲染的 */
const bottomPad = computed(() => {
  if (!virtualEnabled.value) return 0
  const used = offsetY.value + displayRows.value.length * rowHeight()
  return Math.max(0, totalHeight.value - used)
})
</script>

<template>
  <div :class="classes">
    <div v-if="showToolbar" :class="e('toolbar')">
      <span :class="e('meta')">{{ metaText }}</span>
      <span :class="e('actions')">
        <button type="button" :class="e('action')" :title="locale.jsonExpandAll" @click="expandAll">{{ locale.expand }}</button>
        <button type="button" :class="e('action')" :title="locale.jsonCollapseAll" @click="collapseAll">{{ locale.collapse }}</button>
        <button v-if="copyable" type="button" :class="e('action')" :title="locale.jsonCopyAll" @click="copyAll">
          {{ locale.copy }}
        </button>
      </span>
    </div>

    <div v-if="!parsed.ok" :class="e('error')">
      <CgxIcon name="error" :size="14" />
      <span>{{ t(locale.jsonParseFailed, { message: (parsed.error as Error)?.message ?? locale.jsonInvalid }) }}</span>
    </div>

    <div
      v-else
      ref="bodyRef"
      :class="e('body')"
      :style="bodyStyle"
      role="tree"
      :aria-label="rootName"
      @scroll="onBodyScroll"
    >
      <div v-if="virtualEnabled" :style="{ height: `${offsetY}px` }" aria-hidden="true" />
      <div
        v-for="row in displayRows"
        :key="row.path"
        :class="e('row')"
        :style="rowStyle(row)"
        role="treeitem"
        :aria-level="row.depth + 1"
        :aria-expanded="row.expandable ? row.expanded : undefined"
        :aria-label="row.path"
        :tabindex="row.expandable ? 0 : -1"
        @click="onRowClick(row)"
        @keydown.enter.prevent="toggle(row)"
        @keydown.space.prevent="toggle(row)"
      >
        <span
          :class="[e('caret'), is('hidden', !row.expandable)]"
          role="button"
          :tabindex="row.expandable ? 0 : -1"
          :aria-label="row.expanded ? locale.collapse : locale.expand"
          @click.stop="toggle(row)"
          @keydown.enter.prevent="toggle(row)"
          @keydown.space.prevent="toggle(row)"
        >
          <CgxIcon v-if="row.expandable" :name="row.expanded ? 'chevron-down' : 'chevron-right'" :size="12" />
        </span>

        <span
          :class="[e('key'), is('copyable', copyable && row.depth > 0)]"
          :title="copyable ? t(locale.jsonCopyPath, { path: row.path }) : row.path"
          @click.stop="copyPath(row)"
        >
          <template v-for="(seg, i) in segments(row.key)" :key="i">
            <mark v-if="seg.hit" :class="e('hit')">{{ seg.text }}</mark>
            <template v-else>{{ seg.text }}</template>
          </template>
        </span>
        <span :class="e('colon')">:</span>

        <template v-if="row.expandable">
          <span :class="[e('bracket'), e('toggle')]" @click.stop="toggle(row)">
            {{ row.type === 'array' ? '[' : '{' }}
            <span v-if="!row.expanded" :class="e('summary')">
              {{ row.type === 'array' ? '…' : '…' }}
            </span>
            {{ row.type === 'array' ? ']' : '}' }}
          </span>
          <span :class="e('count')">{{ t(locale.jsonItemCount, { count: row.count }) }}</span>
        </template>

        <span v-else :class="[e('value'), e(`v-${row.type}`)]">
          <template v-for="(seg, i) in segments(row.value)" :key="i">
            <mark v-if="seg.hit" :class="e('hit')">{{ seg.text }}</mark>
            <template v-else>{{ seg.text }}</template>
          </template>
        </span>
      </div>
      <div v-if="virtualEnabled" :style="{ height: `${bottomPad}px` }" aria-hidden="true" />
    </div>
  </div>
</template>

<style>
.cgx-json-viewer {
  --cgx-json-key: #9a3b2e;
  --cgx-json-string: #2f7d4f;
  --cgx-json-number: #1f6fb2;
  --cgx-json-boolean: #8a5bb5;
  --cgx-json-null: var(--cgx-color-text-3);
  --cgx-json-bracket: var(--cgx-color-text-2);
  --cgx-json-bg: var(--cgx-color-fill-1, #faf7f2);

  display: flex;
  flex-direction: column;
  min-width: 0;
  font-family: var(--cgx-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: var(--cgx-font-size-sm);
  line-height: 1.6;
  color: var(--cgx-color-text-1);
  background: var(--cgx-json-bg);
  border-radius: var(--cgx-radius-md);
}

.cgx-json-viewer--dark {
  --cgx-json-key: #ff9d8a;
  --cgx-json-string: #8fe0a8;
  --cgx-json-number: #8cc6ff;
  --cgx-json-boolean: #d5aaff;
  --cgx-json-null: #9a9a9a;
  --cgx-json-bracket: #cfcfcf;
  --cgx-json-bg: #23201d;

  color: #ece7e0;
}

.cgx-json-viewer.cgx-is-bordered {
  border: 1px solid var(--cgx-color-border-2);
}

.cgx-json-viewer__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 10px;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  border-bottom: 1px solid var(--cgx-color-border-2);
}

.cgx-json-viewer__actions {
  display: inline-flex;
  gap: 4px;
  flex: none;
}

.cgx-json-viewer__action {
  padding: 1px 7px;
  font-family: inherit;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 1px solid var(--cgx-color-border-2);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-json-viewer__action:hover {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary-border);
}

.cgx-json-viewer__body {
  overflow: auto;
  padding: 6px 0;
  overscroll-behavior: contain;
}

.cgx-json-viewer__row {
  display: flex;
  align-items: center;
  gap: 2px;
  min-height: 22px;
  padding-right: 10px;
  white-space: nowrap;
  cursor: default;
}

.cgx-json-viewer__row:focus-visible {
  outline: 2px solid var(--cgx-color-primary, #b04a3a);
  outline-offset: -2px;
  border-radius: 3px;
}

.cgx-json-viewer--compact .cgx-json-viewer__row {
  min-height: 18px;
}

.cgx-json-viewer__row:hover {
  background: color-mix(in srgb, var(--cgx-color-primary) 6%, transparent);
}

.cgx-json-viewer__caret {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 14px;
  height: 14px;
  color: var(--cgx-color-text-3);
  cursor: pointer;
}

.cgx-json-viewer__caret.cgx-is-hidden {
  cursor: default;
}

.cgx-json-viewer__caret:focus-visible {
  outline: 2px solid var(--cgx-color-primary, #b04a3a);
  outline-offset: 1px;
  border-radius: var(--cgx-radius-sm, 4px);
}

.cgx-json-viewer__key {
  color: var(--cgx-json-key);
}

.cgx-json-viewer__key.cgx-is-copyable {
  cursor: copy;
}

.cgx-json-viewer__key.cgx-is-copyable:hover {
  text-decoration: underline dotted;
}

.cgx-json-viewer__colon {
  margin-right: 5px;
  color: var(--cgx-json-bracket);
}

.cgx-json-viewer__bracket {
  color: var(--cgx-json-bracket);
}

.cgx-json-viewer__toggle {
  cursor: pointer;
}

.cgx-json-viewer__summary {
  padding: 0 2px;
  color: var(--cgx-color-text-3);
}

.cgx-json-viewer__count {
  margin-left: 6px;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.cgx-json-viewer__v-string {
  color: var(--cgx-json-string);
}

.cgx-json-viewer__v-number {
  color: var(--cgx-json-number);
}

.cgx-json-viewer__v-boolean {
  color: var(--cgx-json-boolean);
}

.cgx-json-viewer__v-null {
  color: var(--cgx-json-null);
}

.cgx-json-viewer__hit {
  padding: 0 1px;
  color: inherit;
  background: color-mix(in srgb, var(--cgx-color-warning) 38%, transparent);
  border-radius: 2px;
}

.cgx-json-viewer__error {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px;
  color: var(--cgx-color-danger);
}
</style>

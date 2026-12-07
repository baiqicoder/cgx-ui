<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useVirtualList } from '../../composables/use-virtual-list'
import { cx } from '../../utils'
import CgxIcon from '../icon/Icon.vue'
import CgxEmpty from '../empty/Empty.vue'
import CgxCheckbox from '../checkbox/Checkbox.vue'
import CgxSkeleton from '../skeleton/Skeleton.vue'
import type { SortOrder, TableColumn } from './types'

defineOptions({ name: 'CgxTable' })

type Row = Record<string, unknown>

const props = withDefaults(
  defineProps<{
    columns: TableColumn[]
    data: Row[]
    /** 行唯一键字段，不传则用下标 */
    rowKey?: string
    size?: 'sm' | 'md' | 'lg'
    stripe?: boolean
    bordered?: boolean
    /** 列宽可拖拽调整 */
    resizable?: boolean
    /** 拖拽 / 固定列的兜底最小宽度 */
    minColumnWidth?: number
    /** 表格高度（数字按 px）：给了高度才会固定表头 + 内部滚动 */
    height?: number | string
    maxHeight?: number | string
    /** 虚拟滚动：'auto' 表示超过阈值自动开启 */
    virtual?: 'auto' | boolean
    virtualThreshold?: number
    /** 行高（虚拟滚动要求固定行高） */
    rowHeight?: number
    loading?: boolean
    emptyText?: string
    /** 显示多选列（建议同时传 row-key，否则按行下标记录） */
    selectable?: boolean
    /** 受控选中行的 key 列表 */
    selectedKeys?: Array<string | number>
    /** 多选列宽度 */
    selectionWidth?: number
    /** 哪些行可勾选（返回 false 则该行 checkbox 置灰、全选时跳过） */
    rowSelectable?: (row: Row, index: number) => boolean
  }>(),
  {
    size: 'md',
    virtual: 'auto',
    virtualThreshold: 60,
    rowHeight: 44,
    resizable: false,
    minColumnWidth: 72,
    loading: false,
    emptyText: '暂无数据',
    selectable: false,
    selectionWidth: 44,
  },
)

const emit = defineEmits<{
  (e: 'row-click', row: Row, index: number, event: MouseEvent): void
  (e: 'sort-change', key: string, order: SortOrder): void
  (e: 'column-resize', key: string, width: number): void
  (e: 'update:selectedKeys', keys: Array<string | number>): void
  (e: 'selection-change', keys: Array<string | number>, rows: Row[]): void
}>()

const { b, e, m, is, join } = useNamespace('table')

const sortKey = ref('')
const sortOrder = ref<SortOrder>(null)
const currentIndex = ref(-1)

const keyOf = (row: Row, index: number) =>
  props.rowKey ? ((row[props.rowKey] as string | number) ?? index) : index

/** 排序（不改原数组） */
const sortedData = computed<Row[]>(() => {
  if (!sortKey.value || !sortOrder.value) return props.data
  const key = sortKey.value
  const dir = sortOrder.value === 'asc' ? 1 : -1
  return [...props.data].sort((a, b) => {
    const va = a[key]
    const vb = b[key]
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir
    return String(va ?? '').localeCompare(String(vb ?? ''), 'zh-Hans-CN') * dir
  })
})

const wantsVirtual = computed(() => {
  if (props.virtual === false) return false
  if (props.virtual === true) return true
  return sortedData.value.length > props.virtualThreshold
})

const headerHeight = computed(() => (props.size === 'sm' ? 38 : props.size === 'lg' ? 52 : 44))

/** 视口高度（表体可滚动区域） */
const viewportHeight = computed(() => {
  const h = props.height ?? props.maxHeight
  if (typeof h === 'number') return Math.max(h - headerHeight.value, 0)
  return undefined
})

/** 只有拿到确定高度才能虚拟滚动，否则可见区间量不准 */
const virtualEnabled = computed(() => wantsVirtual.value && viewportHeight.value !== undefined)

const virtual = useVirtualList(sortedData, {
  itemHeight: props.rowHeight,
  overscan: 6,
})

const bodyRef = ref<HTMLElement | null>(null)
watch(
  bodyRef,
  (el) => {
    if (el) virtual.containerRef.value = el
  },
  { flush: 'post' },
)

const rows = computed(() => {
  if (virtualEnabled.value) {
    return virtual.visibleItems.value.map((v) => ({ row: v.item, index: v.index, top: v.top }))
  }
  return sortedData.value.map((row, index) => ({ row, index, top: index * props.rowHeight }))
})

const onSort = (col: TableColumn) => {
  if (!col.sortable) return
  if (sortKey.value !== col.key) {
    sortKey.value = col.key
    sortOrder.value = 'asc'
  } else if (sortOrder.value === 'asc') {
    sortOrder.value = 'desc'
  } else if (sortOrder.value === 'desc') {
    sortKey.value = ''
    sortOrder.value = null
  } else {
    sortOrder.value = 'asc'
  }
  emit('sort-change', sortKey.value, sortOrder.value)
}

const onRowClick = (row: Row, index: number, event: MouseEvent) => {
  currentIndex.value = index
  emit('row-click', row, index, event)
}

const cellText = (row: Row, col: TableColumn, index: number) => {
  if (col.render) return col.render(row, index)
  const v = row[col.key]
  if (v === null || v === undefined || v === '') return col.placeholder ?? '—'
  return String(v)
}

/** ---------------- 多选列 ---------------- */
const selectionPx = computed(() => `${props.selectionWidth}px`)

const selectionCellStyle = computed<Record<string, string>>(() => ({
  flex: `0 0 ${selectionPx.value}`,
  width: selectionPx.value,
  minWidth: selectionPx.value,
  maxWidth: selectionPx.value,
}))

const innerSelectedKeys = ref<Array<string | number>>([])

/** 传了 selectedKeys 就按受控模式处理 */
const selectionControlled = computed(() => props.selectedKeys !== undefined)

const currentSelectedKeys = computed<Array<string | number>>(
  () => (selectionControlled.value ? (props.selectedKeys as Array<string | number>) : innerSelectedKeys.value),
)

const selectedKeySet = computed(() => new Set(currentSelectedKeys.value))

const isRowSelectable = (row: Row, index: number) =>
  props.rowSelectable ? props.rowSelectable(row, index) : true

const allRowKeys = computed(() =>
  sortedData.value
    .map((row, index) => (isRowSelectable(row, index) ? keyOf(row, index) : null))
    .filter((key): key is string | number => key !== null),
)

const isRowSelected = (row: Row, index: number) => selectedKeySet.value.has(keyOf(row, index))

const allSelected = computed(
  () => allRowKeys.value.length > 0 && allRowKeys.value.every((k) => selectedKeySet.value.has(k)),
)

const someSelected = computed(
  () => !allSelected.value && allRowKeys.value.some((k) => selectedKeySet.value.has(k)),
)

const commitSelection = (keys: Array<string | number>) => {
  if (!selectionControlled.value) innerSelectedKeys.value = keys
  const keySet = new Set(keys)
  const rows = sortedData.value.filter((row, index) => keySet.has(keyOf(row, index)))
  emit('update:selectedKeys', keys)
  emit('selection-change', keys, rows)
}

const toggleRowSelection = (row: Row, index: number) => {
  if (!isRowSelectable(row, index)) return
  const key = keyOf(row, index)
  const next = new Set(selectedKeySet.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  commitSelection([...next])
}

const toggleAllSelection = () => {
  commitSelection(allSelected.value ? [] : [...allRowKeys.value])
}

/** 清空选中（也支持 ref 调用） */
const clearSelection = () => commitSelection([])

defineExpose({ clearSelection, selectedKeys: currentSelectedKeys })

/** ---------------- 列宽 / 固定列 ---------------- */
const widthOverrides = ref<Record<string, number>>({})

const pxOf = (v: number | string | undefined): number | undefined => {
  if (typeof v === 'number') return v
  if (typeof v === 'string' && /^\d+(\.\d+)?px$/.test(v.trim())) return parseFloat(v)
  return undefined
}

const widthOf = (col: TableColumn): number | undefined =>
  widthOverrides.value[col.key] ?? pxOf(col.width)

const minWidthOf = (col: TableColumn): number => pxOf(col.minWidth) ?? props.minColumnWidth

const fixedInfo = computed(() => {
  const left: TableColumn[] = []
  const right: TableColumn[] = []
  for (const col of props.columns) {
    if (col.fixed === 'left') left.push(col)
    else if (col.fixed === 'right') right.push(col)
  }
  const widthFor = (col: TableColumn) => widthOf(col) ?? minWidthOf(col)
  const leftOffsets: Record<string, number> = {}
  // 多选列本身 sticky 在最左，固定左列要顺延它的宽度
  let acc = props.selectable ? props.selectionWidth : 0
  for (const col of left) {
    leftOffsets[col.key] = acc
    acc += widthFor(col)
  }
  const rightOffsets: Record<string, number> = {}
  acc = 0
  for (let i = right.length - 1; i >= 0; i--) {
    rightOffsets[right[i].key] = acc
    acc += widthFor(right[i])
  }
  return {
    leftOffsets,
    rightOffsets,
    lastLeft: left.length ? left[left.length - 1].key : '',
    firstRight: right.length ? right[0].key : '',
  }
})

const hasFixed = computed(
  () => props.columns.some((c) => c.fixed === 'left') || props.columns.some((c) => c.fixed === 'right'),
)

/** 列宽：给了 width 就固定，否则等分；固定列必须有确定宽度，否则用 minWidth 兜底 */
const colStyle = (col: TableColumn): Record<string, string> => {
  const fixed = col.fixed === 'left' || col.fixed === 'right'
  const w = widthOf(col) ?? (fixed ? minWidthOf(col) : undefined)
  const minW = `${minWidthOf(col)}px`
  if (w) return { flex: `0 0 ${w}px`, width: `${w}px`, minWidth: minW }
  return { flex: '1 1 0', minWidth: minW }
}

/** 单元格样式：固定列额外挂 sticky 偏移 */
const cellStyle = (col: TableColumn) => {
  const style: Record<string, string> = colStyle(col)
  if (col.fixed === 'left') {
    style.position = 'sticky'
    style.left = `${fixedInfo.value.leftOffsets[col.key] ?? 0}px`
  } else if (col.fixed === 'right') {
    style.position = 'sticky'
    style.right = `${fixedInfo.value.rightOffsets[col.key] ?? 0}px`
  }
  return style
}

const fixedClass = (col: TableColumn) =>
  cx(
    col.fixed === 'left' && 'cgx-table__cell--fixed-left',
    col.fixed === 'right' && 'cgx-table__cell--fixed-right',
    col.fixed === 'left' && col.key === fixedInfo.value.lastLeft && 'cgx-is-last-fixed-left',
    col.fixed === 'right' && col.key === fixedInfo.value.firstRight && 'cgx-is-first-fixed-right',
  )

const thClass = (col: TableColumn) =>
  cx(
    e('th'),
    col.sortable && 'cgx-is-sortable',
    col.align && `cgx-table__cell--${col.align}`,
    fixedClass(col),
  )

const cellClass = (col: TableColumn) =>
  cx(
    e('td'),
    col.align && `cgx-table__cell--${col.align}`,
    col.ellipsis && 'cgx-is-ellipsis',
    fixedClass(col),
  )

/** ---------------- 横向滚动同步（表头跟着表体走） ---------------- */
const headerRef = ref<HTMLElement | null>(null)
const gutter = ref(0)
let syncing = false

const onBodyScroll = (event: Event) => {
  virtual.onScroll(event)
  if (syncing) return
  const header = headerRef.value
  if (!header) return
  syncing = true
  header.scrollLeft = (event.currentTarget as HTMLElement).scrollLeft
  syncing = false
}

const onHeaderScroll = (event: Event) => {
  if (syncing) return
  const body = bodyRef.value
  if (!body) return
  syncing = true
  body.scrollLeft = (event.currentTarget as HTMLElement).scrollLeft
  syncing = false
}

/** 表体出现纵向滚动条时，表头右侧留出同样宽度，避免列错位 */
const updateGutter = () => {
  const el = bodyRef.value
  if (!el) return
  gutter.value = Math.max(0, el.offsetWidth - el.clientWidth)
}

const headerRowStyle = computed(() =>
  gutter.value > 0 ? { paddingRight: `${gutter.value}px` } : {},
)

let gutterObserver: ResizeObserver | null = null
onMounted(() => {
  nextTick(updateGutter)
  if (typeof ResizeObserver !== 'undefined' && bodyRef.value) {
    gutterObserver = new ResizeObserver(updateGutter)
    gutterObserver.observe(bodyRef.value)
  }
})
onBeforeUnmount(() => {
  gutterObserver?.disconnect()
  gutterObserver = null
})
watch(
  () => [props.data, props.height, props.maxHeight, props.resizable],
  () => nextTick(updateGutter),
)

/** ---------------- 拖拽调列宽 ---------------- */
const resizingKey = ref('')

const startResize = (event: MouseEvent, col: TableColumn) => {
  if (!props.resizable) return
  const handle = event.currentTarget as HTMLElement
  const th = handle.closest(`.${e('th')}`) as HTMLElement | null
  const startWidth = th?.offsetWidth ?? widthOf(col) ?? minWidthOf(col)
  const startX = event.clientX
  const minW = minWidthOf(col)
  resizingKey.value = col.key

  const onMove = (moveEvent: MouseEvent) => {
    const next = Math.max(minW, Math.round(startWidth + moveEvent.clientX - startX))
    widthOverrides.value = { ...widthOverrides.value, [col.key]: next }
  }
  const onUp = () => {
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', onUp)
    document.body.style.userSelect = ''
    resizingKey.value = ''
    const final = widthOverrides.value[col.key]
    if (final !== undefined) emit('column-resize', col.key, final)
  }

  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
  document.body.style.userSelect = 'none'
}

const tableStyle = computed(() => ({
  height: typeof props.height === 'number' ? `${props.height}px` : props.height,
  maxHeight: typeof props.maxHeight === 'number' ? `${props.maxHeight}px` : props.maxHeight,
}))

const bodyStyle = computed(() => {
  if (!viewportHeight.value) return {}
  return { height: `${viewportHeight.value}px` }
})

const spacerStyle = computed(() => ({ height: `${virtual.totalHeight.value}px` }))

const rowStyle = (top: number) =>
  virtualEnabled.value
    ? { transform: `translateY(${top}px)`, height: `${props.rowHeight}px` }
    : { minHeight: `${props.rowHeight}px` }

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    is('stripe', props.stripe),
    is('bordered', props.bordered),
    is('fixed-header', !!viewportHeight.value),
    is('virtual', virtualEnabled.value),
    is('fixed-columns', hasFixed.value),
    is('resizable', props.resizable),
  ),
)
</script>

<template>
  <div :class="classes" :style="tableStyle" role="table">
    <div ref="headerRef" :class="e('header')" role="rowgroup" @scroll="onHeaderScroll">
      <div :class="e('row')" role="row" :style="headerRowStyle">
        <div
          v-if="selectable"
          :class="cx(e('th'), 'cgx-table__cell--selection')"
          :style="selectionCellStyle"
          role="columnheader"
        >
          <CgxCheckbox
            :model-value="allSelected"
            :indeterminate="someSelected"
            :disabled="!allRowKeys.length"
            size="sm"
            @update:model-value="toggleAllSelection"
            @click.stop
          />
        </div>
        <div
          v-for="col in columns"
          :key="col.key"
          :class="thClass(col)"
          :style="cellStyle(col)"
          role="columnheader"
          :aria-sort="
            sortKey === col.key
              ? sortOrder === 'asc'
                ? 'ascending'
                : sortOrder === 'desc'
                  ? 'descending'
                  : 'none'
              : undefined
          "
          @click="onSort(col)"
        >
          <span :class="e('th-inner')">
            <span :class="e('th-text')">{{ col.title }}</span>
            <span v-if="col.sortable" :class="e('sorter')" aria-hidden="true">
              <CgxIcon
                name="chevron-up"
                :size="9"
                :stroke-width="2.8"
                :class="cx(e('sorter-up'), sortKey === col.key && sortOrder === 'asc' && 'cgx-is-active')"
              />
              <CgxIcon
                name="chevron-down"
                :size="9"
                :stroke-width="2.8"
                :class="cx(e('sorter-down'), sortKey === col.key && sortOrder === 'desc' && 'cgx-is-active')"
              />
            </span>
          </span>
          <span
            v-if="resizable"
            :class="join(e('resizer'), resizingKey === col.key && 'cgx-is-active')"
            aria-hidden="true"
            @mousedown.stop.prevent="startResize($event, col)"
            @click.stop
          />
        </div>
      </div>
    </div>

    <div
      ref="bodyRef"
      :class="cx(e('body'), 'cgx-scroll')"
      :style="bodyStyle"
      role="rowgroup"
      @scroll="onBodyScroll"
    >
      <div v-if="virtualEnabled" :class="e('spacer')" :style="spacerStyle">
        <div
          v-for="item in rows"
          :key="String(keyOf(item.row, item.index))"
          :class="cx(e('row'), e('row--virtual'), currentIndex === item.index && 'cgx-is-current')"
          :style="rowStyle(item.top)"
          role="row"
          @click="onRowClick(item.row, item.index, $event)"
        >
          <div
            v-if="selectable"
            :class="cx(e('td'), 'cgx-table__cell--selection')"
            :style="selectionCellStyle"
            role="cell"
          >
            <CgxCheckbox
              :model-value="isRowSelected(item.row, item.index)"
              :disabled="!isRowSelectable(item.row, item.index)"
              size="sm"
              @update:model-value="toggleRowSelection(item.row, item.index)"
              @click.stop
            />
          </div>
          <div
            v-for="col in columns"
            :key="col.key"
            :class="cellClass(col)"
            :style="cellStyle(col)"
            role="cell"
          >
            <slot
              :name="`cell-${col.key}`"
              :row="item.row"
              :value="item.row[col.key]"
              :index="item.index"
              :column="col"
            >
              {{ cellText(item.row, col, item.index) }}
            </slot>
          </div>
        </div>
      </div>

      <template v-else>
        <div
          v-for="item in rows"
          :key="String(keyOf(item.row, item.index))"
          :class="cx(e('row'), currentIndex === item.index && 'cgx-is-current')"
          :style="rowStyle(item.top)"
          role="row"
          @click="onRowClick(item.row, item.index, $event)"
        >
          <div
            v-if="selectable"
            :class="cx(e('td'), 'cgx-table__cell--selection')"
            :style="selectionCellStyle"
            role="cell"
          >
            <CgxCheckbox
              :model-value="isRowSelected(item.row, item.index)"
              :disabled="!isRowSelectable(item.row, item.index)"
              size="sm"
              @update:model-value="toggleRowSelection(item.row, item.index)"
              @click.stop
            />
          </div>
          <div
            v-for="col in columns"
            :key="col.key"
            :class="cellClass(col)"
            :style="cellStyle(col)"
            role="cell"
          >
            <slot
              :name="`cell-${col.key}`"
              :row="item.row"
              :value="item.row[col.key]"
              :index="item.index"
              :column="col"
            >
              {{ cellText(item.row, col, item.index) }}
            </slot>
          </div>
        </div>
      </template>

      <div v-if="!rows.length && !loading" :class="e('empty')">
        <slot name="empty">
          <CgxEmpty :description="emptyText" size="sm" />
        </slot>
      </div>
    </div>

    <div v-if="loading" :class="e('loading')">
      <CgxSkeleton :rows="5" :avatar="false" />
    </div>
  </div>
</template>

<style>
.cgx-table {
  --cgx-table-head-bg: var(--cgx-color-surface-2);
  --cgx-table-row-hover: var(--cgx-color-surface-hover);

  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 0;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface);
  border-radius: var(--cgx-radius-md);
  overflow: hidden;
}

.cgx-table.cgx-is-bordered {
  border: 1px solid var(--cgx-color-border);
}

.cgx-table__header {
  flex: none;
  overflow-x: auto;
  overflow-y: hidden;
  background: var(--cgx-table-head-bg);
  scrollbar-width: none;
}

.cgx-table__header::-webkit-scrollbar {
  display: none;
}

.cgx-table__row {
  display: flex;
  align-items: stretch;
  width: 100%;
}

.cgx-table__row--virtual {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  will-change: transform;
}

.cgx-table__th {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 0;
  min-width: 0;
  height: 44px;
  padding: 0 14px;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-sm);
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--cgx-color-text-2);
  text-align: left;
  white-space: nowrap;
  background: var(--cgx-table-head-bg);
  border-bottom: 1px solid var(--cgx-color-border);
  user-select: none;
}

.cgx-table--sm .cgx-table__th {
  height: 38px;
  padding: 0 10px;
  font-size: var(--cgx-font-size-xs);
}

.cgx-table--lg .cgx-table__th {
  height: 52px;
  padding: 0 18px;
  font-size: var(--cgx-font-size-md);
}

.cgx-table__th.cgx-is-sortable {
  cursor: pointer;
}

.cgx-table__th.cgx-is-sortable:hover {
  color: var(--cgx-color-primary);
}

.cgx-table__th-inner {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.cgx-table__th-text {
  overflow: hidden;
  text-overflow: ellipsis;
}

.cgx-table__sorter {
  display: inline-flex;
  flex-direction: column;
  line-height: 0;
  color: var(--cgx-color-text-3);
}

.cgx-table__sorter svg {
  opacity: 0.4;
  transition: opacity var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-table__sorter svg.cgx-is-active {
  opacity: 1;
  color: var(--cgx-color-primary);
}

/* 表体：有高度时内部滚动，没有高度时自然撑开 */
.cgx-table__body {
  position: relative;
  flex: none;
  overflow-y: auto;
  overflow-x: auto;
  overscroll-behavior: contain;
}

.cgx-table.cgx-is-fixed-header .cgx-table__body {
  flex: 1 1 auto;
  min-height: 0;
}

.cgx-table__spacer {
  position: relative;
  width: 100%;
}

.cgx-table__td {
  display: flex;
  align-items: center;
  flex: 1 1 0;
  min-width: 0;
  min-height: 44px;
  padding: 0 14px;
  font-size: var(--cgx-font-size-md);
  line-height: 1.5;
  text-align: left;
  background: var(--cgx-color-surface);
  border-bottom: 1px solid var(--cgx-color-border);
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-table--sm .cgx-table__td {
  min-height: 38px;
  padding: 0 10px;
  font-size: var(--cgx-font-size-sm);
}

.cgx-table--lg .cgx-table__td {
  min-height: 52px;
  padding: 0 18px;
}

.cgx-table.cgx-is-virtual .cgx-table__td {
  min-height: 0;
  height: 100%;
}

.cgx-table__td.cgx-is-ellipsis {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-table__row:hover > .cgx-table__td {
  background: var(--cgx-table-row-hover);
}

.cgx-table.cgx-is-stripe .cgx-table__body > .cgx-table__row:nth-child(even) > .cgx-table__td {
  background: var(--cgx-color-surface-2);
}

.cgx-table__row.cgx-is-current > .cgx-table__td {
  background: var(--cgx-color-primary-soft);
  color: var(--cgx-color-text);
}

.cgx-table__cell--center {
  justify-content: center;
  text-align: center !important;
}
.cgx-table__cell--right {
  justify-content: flex-end;
  text-align: right !important;
}
.cgx-table__cell--left {
  justify-content: flex-start;
  text-align: left !important;
}

.cgx-table.cgx-is-bordered .cgx-table__td,
.cgx-table.cgx-is-bordered .cgx-table__th {
  border-right: 1px solid var(--cgx-color-border);
}

.cgx-table.cgx-is-bordered .cgx-table__td:last-child,
.cgx-table.cgx-is-bordered .cgx-table__th:last-child {
  border-right: 0;
}

/* ---------------- 固定列 ---------------- */
.cgx-table__th.cgx-table__cell--fixed-left,
.cgx-table__th.cgx-table__cell--fixed-right,
.cgx-table__td.cgx-table__cell--fixed-left,
.cgx-table__td.cgx-table__cell--fixed-right {
  position: sticky;
  z-index: 2;
}

.cgx-table__th.cgx-table__cell--fixed-left,
.cgx-table__th.cgx-table__cell--fixed-right {
  z-index: 3;
}

.cgx-table__td.cgx-is-last-fixed-left,
.cgx-table__th.cgx-is-last-fixed-left {
  box-shadow: 6px 0 8px -8px rgb(0 0 0 / 45%);
}

.cgx-table__td.cgx-is-first-fixed-right,
.cgx-table__th.cgx-is-first-fixed-right {
  box-shadow: -6px 0 8px -8px rgb(0 0 0 / 45%);
}

/* ---------------- 多选列 ---------------- */
.cgx-table__th.cgx-table__cell--selection,
.cgx-table__td.cgx-table__cell--selection {
  position: sticky;
  left: 0;
  z-index: 2;
  flex: 0 0 auto;
  justify-content: center;
  padding: 0 8px;
}

.cgx-table__th.cgx-table__cell--selection {
  z-index: 3;
}

/* ---------------- 列宽拖拽 ---------------- */
.cgx-table__resizer {
  position: absolute;
  top: 0;
  right: 0;
  width: 8px;
  height: 100%;
  cursor: col-resize;
  user-select: none;
  z-index: 1;
}

.cgx-table__resizer::after {
  content: '';
  position: absolute;
  top: 28%;
  right: 3px;
  width: 2px;
  height: 44%;
  background: var(--cgx-color-border);
  border-radius: 1px;
  opacity: 0;
  transition: opacity var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-table__resizer:hover::after,
.cgx-table__resizer.cgx-is-active::after {
  opacity: 1;
  background: var(--cgx-color-primary);
}

.cgx-table__empty {
  padding: var(--cgx-space-2);
}
.cgx-table__loading {
  position: absolute;
  inset: 0;
  padding: var(--cgx-space-4);
  background: color-mix(in srgb, var(--cgx-color-surface) 84%, transparent);
  backdrop-filter: blur(1px);
}
</style>

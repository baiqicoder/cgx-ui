<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useClickOutside } from '../../composables/use-click-outside'
import { useVirtualList } from '../../composables/use-virtual-list'
import { useLocale } from '../../composables/use-locale'
import { cx } from '../../utils'
import CgxIcon from '../icon/Icon.vue'
import CgxEmpty from '../empty/Empty.vue'
import CgxCheckbox from '../checkbox/Checkbox.vue'
import CgxSkeleton from '../skeleton/Skeleton.vue'
import CgxScrollbar from '../scrollbar/Scrollbar.vue'
import type { SortOrder, TableColumn, TableColumnState } from './types'
import { useColumnState } from './use-column-state'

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
    /** 显示「列设置」面板：显隐 / 冻结 / 拖动排序 */
    columnSettings?: boolean
    /** 把列宽、显隐、顺序、冻结缓存到 localStorage 的 key；不传则不缓存 */
    persistKey?: string
    /** 外部给一份列状态作为初值，之后由用户操作接管 */
    columnState?: Partial<TableColumnState>
    /** 卡片模式：一条数据一张卡片，主要给移动端；'auto' 按容器宽度自动切 */
    cardMode?: boolean | 'auto'
    /** card-mode="auto" 时切到卡片模式的容器宽度阈值（px） */
    cardBreakpoint?: number
  }>(),
  {
    size: 'md',
    virtual: 'auto',
    virtualThreshold: 60,
    rowHeight: 44,
    resizable: false,
    minColumnWidth: 72,
    loading: false,
    emptyText: undefined,
    selectable: false,
    selectionWidth: 44,
    columnSettings: false,
    cardMode: false,
    cardBreakpoint: 640,
  },
)

const emit = defineEmits<{
  (e: 'row-click', row: Row, index: number, event: MouseEvent): void
  (e: 'sort-change', key: string, order: SortOrder): void
  (e: 'column-resize', key: string, width: number): void
  (e: 'update:selectedKeys', keys: Array<string | number>): void
  (e: 'selection-change', keys: Array<string | number>, rows: Row[]): void
  (e: 'column-change', state: TableColumnState): void
}>()

const { b, e, m, is, join } = useNamespace('table')
const { locale } = useLocale()
/** 没传 emptyText 时用文案包里的空态文案 */
const mergedEmptyText = computed(() => props.emptyText ?? locale.value.tableEmpty)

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
    return String(va ?? '').localeCompare(String(vb ?? ''), locale.value.name) * dir
  })
})

/* ---------------- 卡片模式 ---------------- */
const rootRef = ref<HTMLElement | null>(null)
const containerWidth = ref(0)
let cardObserver: ResizeObserver | null = null

const isCard = computed(
  () =>
    props.cardMode === true ||
    (props.cardMode === 'auto' &&
      containerWidth.value > 0 &&
      containerWidth.value <= props.cardBreakpoint),
)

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
const virtualEnabled = computed(
  () => wantsVirtual.value && viewportHeight.value !== undefined && !isCard.value,
)

const virtual = useVirtualList(sortedData, {
  itemHeight: props.rowHeight,
  overscan: 6,
})

/**
 * 滚动交给 CgxScrollbar（项目自己的自绘滚动条），不再用浏览器原生滚动条。
 *
 * 真正的 scrollport 是 Scrollbar 内部的 view 元素，sticky 表头、
 * 冻结列的 sticky 都是相对它算的，所以横向仍然只有一份 scrollLeft。
 */
const scrollRef = ref<InstanceType<typeof CgxScrollbar> | null>(null)

const scrollView = (): HTMLElement | null => {
  const inst = scrollRef.value as unknown as { viewRef?: HTMLElement | null } | null
  return inst?.viewRef ?? null
}

watch(
  scrollRef,
  () => {
    const el = scrollView()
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

/** ---------------- 列状态：顺序 / 显隐 / 列宽 / 冻结 ---------------- */
const columnsApi = useColumnState({
  columns: () => props.columns,
  storageKey: () => props.persistKey,
  minColumnWidth: () => props.minColumnWidth,
  onChange: (state) => emit('column-change', state),
})

// 外部传入的初始列状态（只在挂载时用一次，之后交给用户操作）
columnsApi.apply(props.columnState)

const { allColumns, visibleColumns, hiddenSet, canHide, toggleVisible, cycleFixed } = columnsApi

/** 拖拽过程中只做预览，松手才写进列状态 */
const resizePreview = ref<{ key: string; width: number } | null>(null)

const widthOf = (col: TableColumn): number | undefined =>
  resizePreview.value?.key === col.key ? resizePreview.value.width : columnsApi.widthOf(col)

const minWidthOf = (col: TableColumn): number => columnsApi.minWidthOf(col)

const fixedOf = (col: TableColumn) => columnsApi.fixedOf(col)

/**
 * 有效冻结：只认从左右两端连续的那一段。
 * 中间夹了非冻结列的「冻结列」不算数 —— 它的 sticky 偏移会和相邻列叠在一起，
 * 表现出来就是交界处错位、拖动时来回抖。
 */
const effectiveFixed = computed(() => {
  const map: Record<string, 'left' | 'right'> = {}
  const cols = visibleColumns.value
  for (const col of cols) {
    if (fixedOf(col) !== 'left') break
    map[col.key] = 'left'
  }
  for (let i = cols.length - 1; i >= 0; i--) {
    if (fixedOf(cols[i]) !== 'right') break
    map[cols[i].key] = 'right'
  }
  return map
})

const isFixedLeft = (col: TableColumn) => effectiveFixed.value[col.key] === 'left'
const isFixedRight = (col: TableColumn) => effectiveFixed.value[col.key] === 'right'
const isFixed = (col: TableColumn) => isFixedLeft(col) || isFixedRight(col)

/**
 * 固定列的 sticky 偏移。
 * 只统计「可见」的冻结列：隐藏掉的列不占位置，否则会空出一条缝。
 */
const fixedInfo = computed(() => {
  const cols = visibleColumns.value
  const left = cols.filter(isFixedLeft)
  const right = cols.filter(isFixedRight)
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

const hasFixed = computed(() => visibleColumns.value.some(isFixed))

/**
 * 每一列的最终宽度（px），表头和表体都从这里取，是唯一来源。
 *
 * 宽度全部算死，富余的空间补给最后一个「非冻结」列：
 * 冻结列宽度保持稳定，sticky 偏移才不会跟着跳。
 */
const colWidths = computed<Record<string, number>>(() => {
  const cols = visibleColumns.value
  const base = cols.map((c) => widthOf(c) ?? minWidthOf(c))
  const out: Record<string, number> = {}
  cols.forEach((c, i) => (out[c.key] = base[i]))

  const sum = base.reduce((a, b) => a + b, 0) + (props.selectable ? props.selectionWidth : 0)
  // CgxScrollbar 的滚动条是覆盖层（原生滚动条已隐藏），不占内容宽度，所以不用预留
  const avail = containerWidth.value
  if (avail > sum) {
    // 富余的宽度补给最后一个非冻结列；冻结列宽度保持稳定，sticky 偏移才不会跟着跳
    for (let i = cols.length - 1; i >= 0; i--) {
      if (!isFixed(cols[i])) {
        out[cols[i].key] = base[i] + (avail - sum)
        break
      }
    }
  }
  return out
})

const colStyle = (col: TableColumn): Record<string, string> => {
  const w = colWidths.value[col.key] ?? minWidthOf(col)
  return { flex: `0 0 ${w}px`, width: `${w}px`, minWidth: `${minWidthOf(col)}px` }
}

/** 单元格样式：固定列额外挂 sticky 偏移 */
/**
 * 单元格样式：固定列额外挂 sticky 偏移。
 *
 * 表头和表体在同一个 scrollport 里，所以这里的偏移两边完全通用，
 * 不需要给表头单独补偿什么。
 */
const cellStyle = (col: TableColumn) => {
  const style: Record<string, string> = colStyle(col)
  if (isFixedLeft(col)) {
    style.position = 'sticky'
    style.left = `${fixedInfo.value.leftOffsets[col.key] ?? 0}px`
  } else if (isFixedRight(col)) {
    style.position = 'sticky'
    style.right = `${fixedInfo.value.rightOffsets[col.key] ?? 0}px`
  }
  return style
}

/**
 * 冻结列的类。
 * cgx-is-last-fixed-left / cgx-is-first-fixed-right 只是「边界画在哪」的钩子，
 * 本身不带任何视觉样式 —— 真正的边界由伪元素按整格高铺出来（见 CSS），
 * 相邻行首尾相接，看上去是一整条连贯的列边界，而不是一段一段的。
 */
const fixedClass = (col: TableColumn) =>
  cx(
    isFixedLeft(col) && 'cgx-table__cell--fixed-left',
    isFixedRight(col) && 'cgx-table__cell--fixed-right',
    isFixedLeft(col) && col.key === fixedInfo.value.lastLeft && 'cgx-is-last-fixed-left',
    isFixedRight(col) && col.key === fixedInfo.value.firstRight && 'cgx-is-first-fixed-right',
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

/** 拖列宽中：这期间布局每帧都在变，不再量滚动条宽度 */
const resizingKey = ref('')

/** 横向滚动位置，用来决定冻结列交界处要不要投影 */
const scrollLeftPx = ref(0)
const scrollMax = ref(0)
const canScrollLeft = computed(() => scrollLeftPx.value > 1)
const canScrollRight = computed(() => scrollLeftPx.value < scrollMax.value - 1)

const readScrollMetrics = () => {
  const el = scrollView()
  if (!el) return
  scrollLeftPx.value = el.scrollLeft
  scrollMax.value = Math.max(0, el.scrollWidth - el.clientWidth)
}

/**
 * 唯一的滚动容器：表头和表体都在里面，横向只有一份 scrollLeft。
 *
 * 表头是 sticky 的，但它在流内仍然占位，所以虚拟滚动要用的「表体滚了多少」
 * 得减掉表头高度。
 *
 * 注意不要用回调里的 event.currentTarget：Scrollbar 的 scroll 是 rAF 合帧后
 * 再 emit 的，那时事件已经派发完，currentTarget 是 null。直接读 view 元素。
 */
const onScroll = () => {
  const el = scrollView()
  if (!el) return
  scrollLeftPx.value = el.scrollLeft
  scrollMax.value = Math.max(0, el.scrollWidth - el.clientWidth)
  virtual.scrollTop.value = Math.max(0, el.scrollTop - headerHeight.value)
}

onMounted(() => {
  nextTick(readScrollMetrics)
  if (typeof ResizeObserver === 'undefined') return
  // 卡片模式按容器宽度切换，所以量根节点
  if (rootRef.value) {
    containerWidth.value = rootRef.value.clientWidth
    cardObserver = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width
      if (typeof w === 'number') containerWidth.value = w
    })
    cardObserver.observe(rootRef.value)
  }
})
onBeforeUnmount(() => {
  cardObserver?.disconnect()
  cardObserver = null
})
watch(
  () => [props.data, props.height, props.maxHeight, visibleColumns.value.length],
  () => nextTick(readScrollMetrics),
)
/** ---------------- 拖拽列宽 ---------------- */
const startResize = (event: MouseEvent, col: TableColumn) => {
  if (!props.resizable) return
  const handle = event.currentTarget as HTMLElement
  const th = handle.closest(`.${e('th')}`) as HTMLElement | null
  // 用实测宽度起算：列定义里可能只写了 minWidth，和实际渲染宽度不一定相等
  const startWidth = Math.round(
    th?.getBoundingClientRect().width ?? widthOf(col) ?? minWidthOf(col),
  )
  const startX = event.clientX
  const minW = minWidthOf(col)
  resizingKey.value = col.key

  // 一帧最多写一次预览：mousemove 一帧可能来好几次，每次都触发重排就会看着抖
  let frame = 0
  let nextWidth = startWidth

  const flush = () => {
    frame = 0
    if (nextWidth === resizePreview.value?.width) return
    resizePreview.value = { key: col.key, width: nextWidth }
  }

  const onMove = (moveEvent: MouseEvent) => {
    nextWidth = Math.max(minW, Math.round(startWidth + moveEvent.clientX - startX))
    if (frame) return
    frame = requestAnimationFrame(flush)
  }
  const onUp = () => {
    if (frame) {
      cancelAnimationFrame(frame)
      frame = 0
      flush()
    }
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', onUp)
    document.body.style.userSelect = ''
    resizingKey.value = ''
    const final = resizePreview.value?.width
    if (final !== undefined) {
      columnsApi.setWidth(col.key, final)
      emit('column-resize', col.key, final)
    }
    resizePreview.value = null
    // 列宽定下来后再量一次滚动范围（决定冻结列交界处要不要投影）
    nextTick(readScrollMetrics)
  }

  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
  document.body.style.userSelect = 'none'
}

/* ---------------- 列设置面板 ---------------- */
const settingsOpen = ref(false)
const settingsRef = ref<HTMLElement | null>(null)

useClickOutside(
  settingsRef,
  () => (settingsOpen.value = false),
  () => settingsOpen.value,
)

const dragKey = ref('')
const dragOverKey = ref('')

const onColumnDragStart = (event: DragEvent, col: TableColumn) => {
  dragKey.value = col.key
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    // Firefox 不 setData 就不让拖
    event.dataTransfer.setData('text/plain', col.key)
  }
}

const onColumnDragOver = (col: TableColumn) => {
  if (!dragKey.value) return
  dragOverKey.value = col.key
}

const onColumnDrop = (col: TableColumn) => {
  if (dragKey.value) columnsApi.moveColumn(dragKey.value, col.key)
  onColumnDragEnd()
}

const onColumnDragEnd = () => {
  dragKey.value = ''
  dragOverKey.value = ''
}

const resetColumnState = () => {
  columnsApi.reset()
  settingsOpen.value = false
}

const fixedIcon = (col: TableColumn) => {
  const f = fixedOf(col)
  return f === 'left' ? 'chevron-left' : f === 'right' ? 'chevron-right' : 'minus'
}

const fixedTitle = (col: TableColumn) => {
  const f = fixedOf(col)
  return f === 'left'
    ? locale.value.tableFrozenLeft
    : f === 'right'
      ? locale.value.tableFrozenRight
      : locale.value.tableFreezeLeft
}

/* ---------------- 卡片模式 ---------------- */
/** 卡片标题列：标了 cardTitle 的那列，否则第一列 */
const cardTitleColumn = computed(
  () => visibleColumns.value.find((c) => c.cardTitle) ?? visibleColumns.value[0],
)

/** 卡片正文：除标题列之外的可见列，cardVisible=false 的跳过 */
const cardFields = computed(() =>
  visibleColumns.value.filter(
    (c) => c.key !== cardTitleColumn.value?.key && !c.cardTitle && (c.cardVisible ?? true),
  ),
)

const cardTitleText = (row: Row, index: number) => {
  const col = cardTitleColumn.value
  return col ? cellText(row, col, index) : ''
}

defineExpose({ clearSelection, selectedKeys: currentSelectedKeys, resetColumnState })

const tableStyle = computed(() => ({
  height: typeof props.height === 'number' ? `${props.height}px` : props.height,
  maxHeight: typeof props.maxHeight === 'number' ? `${props.maxHeight}px` : props.maxHeight,
}))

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
    is('card', isCard.value),
    is('settings-open', settingsOpen.value),
    is('resizing', !!resizingKey.value),
    is('scrolled-left', canScrollLeft.value),
    is('scrolled-right', canScrollRight.value),
  ),
)
</script>

<template>
  <div ref="rootRef" :class="classes" :style="tableStyle" :role="isCard ? 'list' : 'table'">
    <!-- 列设置：显隐 / 冻结 / 拖动排序 -->
    <div v-if="columnSettings" :class="e('toolbar')">
      <slot name="toolbar" />
      <div ref="settingsRef" :class="e('settings')">
        <button
          type="button"
          :class="e('settings-btn')"
          :aria-expanded="settingsOpen"
          @click="settingsOpen = !settingsOpen"
        >
          <CgxIcon name="settings" :size="14" />
          <span>{{ locale.tableColumnSettings }}</span>
          <span :class="e('settings-count')">{{ visibleColumns.length }}/{{ allColumns.length }}</span>
        </button>

        <div v-if="settingsOpen" :class="e('settings-panel')" role="dialog" :aria-label="locale.tableColumnSettings">
          <div :class="e('settings-head')">
            <span>{{ locale.tableColumnSettingsTip }}</span>
            <button type="button" :class="e('settings-reset')" @click="resetColumnState">{{ locale.reset }}</button>
          </div>
          <ul :class="e('settings-list')">
            <li
              v-for="col in allColumns"
              :key="col.key"
              :class="[
                e('settings-item'),
                is('dragging', dragKey === col.key),
                is('drag-over', dragOverKey === col.key && dragKey !== col.key),
              ]"
              draggable="true"
              @dragstart="onColumnDragStart($event, col)"
              @dragover.prevent="onColumnDragOver(col)"
              @drop.prevent="onColumnDrop(col)"
              @dragend="onColumnDragEnd"
            >
              <CgxIcon name="drag" :size="12" :class="e('settings-handle')" />
              <CgxCheckbox
                :model-value="!hiddenSet.has(col.key)"
                :disabled="!hiddenSet.has(col.key) && !canHide(col)"
                size="sm"
                @update:model-value="toggleVisible(col.key)"
              />
              <span :class="e('settings-name')">{{ col.title }}</span>
              <button
                type="button"
                :class="e('settings-fixed')"
                :title="fixedTitle(col)"
                @click="cycleFixed(col)"
              >
                <CgxIcon
                  :name="fixedIcon(col)"
                  :size="12"
                  :stroke-width="2.2"
                  :class="is('fixed-on', !!fixedOf(col))"
                />
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!--
      单一滚动容器：表头 sticky 在顶部，和表体共用同一个 scrollport。

      以前是表头 / 表体两个独立滚动容器，靠 JS 同步 scrollLeft，有三个绕不过去的坑：
        1. scroll 事件是异步派发的，靠标志位防回环并不可靠，两边会互相拉扯；
        2. 表头为了避开竖向滚动条得少一块可视宽度，两边能滚的距离不一样，
           滚到边上必然差那几个像素；
        3. 冻结列的 sticky 偏移各自相对自己的容器算，两套基准很难对齐。
      合成一个容器之后这些问题全部消失：横向只有一份 scrollLeft，列位置天然一致。
    -->
    <CgxScrollbar
      v-if="!isCard"
      ref="scrollRef"
      :class="e('scroll')"
      :size="8"
      @scroll="onScroll"
    >
      <div :class="e('header')" role="rowgroup">
        <div :class="e('row')" role="row">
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
          v-for="col in visibleColumns"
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

      <div :class="e('body')" role="rowgroup">
      <!-- 与表头同一份列宽 -->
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
            v-for="col in visibleColumns"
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
            v-for="col in visibleColumns"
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
          <CgxEmpty :description="mergedEmptyText" size="sm" />
        </slot>
      </div>
      </div>
    </CgxScrollbar>

    <!-- 卡片模式：一条数据一张卡片，移动端用 -->
    <div v-else :class="e('cards')" role="list">
      <div
        v-for="item in rows"
        :key="String(keyOf(item.row, item.index))"
        :class="cx(e('card'), currentIndex === item.index && 'cgx-is-current')"
        role="listitem"
        @click="onRowClick(item.row, item.index, $event)"
      >
        <div :class="e('card-head')">
          <CgxCheckbox
            v-if="selectable"
            :model-value="isRowSelected(item.row, item.index)"
            :disabled="!isRowSelectable(item.row, item.index)"
            size="sm"
            @update:model-value="toggleRowSelection(item.row, item.index)"
            @click.stop
          />
          <slot name="card-title" :row="item.row" :index="item.index" :column="cardTitleColumn">
            <span :class="e('card-title')">{{ cardTitleText(item.row, item.index) }}</span>
          </slot>
          <div :class="e('card-extra')">
            <slot name="card-extra" :row="item.row" :index="item.index" />
          </div>
        </div>

        <slot name="card" :row="item.row" :index="item.index" :columns="visibleColumns">
          <dl :class="e('card-body')">
            <div
              v-for="col in cardFields"
              :key="col.key"
              :class="cx(e('card-field'), col.cardBody && 'cgx-is-block')"
            >
              <dt :class="e('card-label')">{{ col.title }}</dt>
              <dd :class="e('card-value')">
                <slot
                  :name="`cell-${col.key}`"
                  :row="item.row"
                  :value="item.row[col.key]"
                  :index="item.index"
                  :column="col"
                >
                  {{ cellText(item.row, col, item.index) }}
                </slot>
              </dd>
            </div>
          </dl>
        </slot>
      </div>

      <div v-if="!rows.length && !loading" :class="e('empty')">
        <slot name="empty">
          <CgxEmpty :description="mergedEmptyText" size="sm" />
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

/* 列设置面板是绝对定位的，开着的时候不能裁切，否则短表格会把面板切掉 */
.cgx-table.cgx-is-settings-open {
  overflow: visible;
}

/*
 * 唯一的滚动容器（CgxScrollbar 的根）：表头 sticky 在里面，和表体共用一个 scrollport。
 * 横向只有一份 scrollLeft，所以列位置天然对齐，不需要任何同步逻辑。
 *
 * 滚动条是自绘的覆盖层，原生滚动条已在 .cgx-scrollbar__view 里隐藏，
 * 所以不需要 scrollbar-gutter 预留，也不会出现「两边可滚距离不一样」的问题。
 */
.cgx-table__scroll {
  flex: 1 1 auto;
  min-height: 0;
}

/* 表头：粘在滚动容器顶部 */
.cgx-table__header {
  position: sticky;
  top: 0;
  z-index: 3;
  background: var(--cgx-table-head-bg);
}

/* 列宽都由 colStyle 算死，行只负责把它们摆开：不参与平分，表头表体才对得齐 */
/* 列宽都由 colStyle 算死；行宽取列宽之和（min-width 兜住不满一屏的短表） */
.cgx-table__row {
  display: flex;
  align-items: stretch;
  width: max-content;
  min-width: 100%;
}

.cgx-table__row--virtual {
  position: absolute;
  top: 0;
  left: 0;
  will-change: transform;
}

.cgx-table__th {
  position: relative;
  display: flex;
  align-items: center;
  flex: none;
  box-sizing: border-box;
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

/* 表体：滚动交给外层的 __scroll，自己只负责排内容 */
.cgx-table__body {
  position: relative;
}

.cgx-table__spacer {
  position: relative;
  width: 100%;
}

.cgx-table__td {
  /* 冻结列要 sticky，边界伪元素也要定位，所以统一 relative */
  position: relative;
  display: flex;
  align-items: center;
  flex: none;
  box-sizing: border-box;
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

/*
 * 冻结列和普通列交界处的那道边界。
 *
 * 只画 1px 实线，颜色和表格边框一样，所以看着就是「这一列的分隔线」，
 * 而不是给每个格子贴一块冻结提示。上下相邻的格子首尾相接，整列是一条连贯的线。
 *
 * 用伪元素而不是 box-shadow：box-shadow 的负 spread 会连竖直方向一起缩，
 * 每格画出来的投影上下都短一截，拼起来就是断断续续的虚线感。
 *
 * 只在「那一侧确实还藏着内容」时才画：没滚动时和普通表格完全一样。
 */
.cgx-table.cgx-is-scrolled-left .cgx-table__th.cgx-is-last-fixed-left::after,
.cgx-table.cgx-is-scrolled-left .cgx-table__td.cgx-is-last-fixed-left::after,
.cgx-table.cgx-is-scrolled-right .cgx-table__th.cgx-is-first-fixed-right::after,
.cgx-table.cgx-is-scrolled-right .cgx-table__td.cgx-is-first-fixed-right::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--cgx-color-border-strong);
  pointer-events: none;
}

.cgx-table.cgx-is-scrolled-left .cgx-table__th.cgx-is-last-fixed-left::after,
.cgx-table.cgx-is-scrolled-left .cgx-table__td.cgx-is-last-fixed-left::after {
  right: 0;
}

.cgx-table.cgx-is-scrolled-right .cgx-table__th.cgx-is-first-fixed-right::after,
.cgx-table.cgx-is-scrolled-right .cgx-table__td.cgx-is-first-fixed-right::after {
  left: 0;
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
/* 拖列宽时关掉单元格过渡：背景 / 边框的颜色过渡跟不上宽度变化，看着就像在抖 */
.cgx-table.cgx-is-resizing .cgx-table__td,
.cgx-table.cgx-is-resizing .cgx-table__th {
  transition: none;
}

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
/* ---------------- 列设置 ---------------- */

.cgx-table__toolbar {
  /* 相对定位 + 高 z-index：面板要盖过 sticky 表头（z-index: 3）和冻结列（z-index: 2）。
     不抬这一层的话，__settings 的 z-index 只在自己的层叠上下文里生效，
     整块仍然排在表头下面，面板就被冻结列压住了。 */
  position: relative;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex: none;
  padding: 8px 10px;
  background: var(--cgx-color-surface);
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-table__settings {
  position: relative;
  /* 面板要盖在表头 / 表体上面 */
  z-index: 2;
}

.cgx-table__settings-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 26px;
  padding: 0 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-full);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-table__settings-btn:hover {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary-border);
}

.cgx-table__settings-count {
  font-family: var(--cgx-font-mono);
  font-size: 10px;
  color: var(--cgx-color-text-3);
}

.cgx-table__settings-panel {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 20;
  width: 232px;
  padding: 8px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-md);
  animation: cgx-table-pop 0.16s var(--cgx-ease-out) both;
}

@keyframes cgx-table-pop {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}

.cgx-table__settings-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 4px 8px;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.cgx-table__settings-reset {
  padding: 0;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-primary);
  background: none;
  border: 0;
  cursor: pointer;
}

.cgx-table__settings-reset:hover {
  text-decoration: underline;
}

.cgx-table__settings-list {
  margin: 0;
  padding: 0;
  max-height: 264px;
  overflow-y: auto;
  list-style: none;
}

.cgx-table__settings-item {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 6px;
  border-radius: var(--cgx-radius-sm);
  cursor: grab;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    opacity var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-table__settings-item:hover {
  background: var(--cgx-color-surface-hover);
}

.cgx-table__settings-item.cgx-is-dragging {
  opacity: 0.4;
}

.cgx-table__settings-item.cgx-is-drag-over {
  background: var(--cgx-color-primary-soft);
  box-shadow: inset 0 2px 0 var(--cgx-color-primary);
}

.cgx-table__settings-handle {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-table__settings-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.cgx-table__settings-fixed {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 22px;
  height: 22px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-table__settings-fixed:hover {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-border);
}

.cgx-table__settings-fixed .cgx-is-fixed-on {
  color: var(--cgx-color-primary);
}

/* ---------------- 卡片模式 ---------------- */

.cgx-table__cards {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  padding: 10px;
  overflow-y: auto;
}

.cgx-table__card {
  padding: 12px 14px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-xs);
  cursor: pointer;
  transition: transform var(--cgx-duration) var(--cgx-ease-out),
    box-shadow var(--cgx-duration) var(--cgx-ease-out),
    border-color var(--cgx-duration) var(--cgx-ease);
}

.cgx-table__card:hover {
  transform: translateY(-2px);
  border-color: var(--cgx-color-border-strong);
  box-shadow: var(--cgx-shadow-sm);
}

.cgx-table__card.cgx-is-current {
  border-color: var(--cgx-color-primary);
}

.cgx-table__card-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.cgx-table__card-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  font-weight: 600;
  color: var(--cgx-color-text);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.cgx-table__card-extra {
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
}

.cgx-table__card-body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 14px;
  margin: 0;
}

.cgx-table__card-field {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}

/* cardBody 的列占满一行 */
.cgx-table__card-field.cgx-is-block {
  grid-column: 1 / -1;
}

.cgx-table__card-label {
  flex: none;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.cgx-table__card-value {
  flex: 1;
  min-width: 0;
  margin: 0;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text);
  overflow-wrap: anywhere;
}

@media (max-width: 420px) {
  .cgx-table__card-body {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cgx-table__card,
  .cgx-table__settings-panel {
    animation: none;
    transition: none;
  }

  .cgx-table__card:hover {
    transform: none;
  }
}
</style>

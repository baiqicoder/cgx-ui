import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { emptyColumnState, type TableColumn, type TableColumnState } from './types'

/** '120' / '120px' → 120；其余（'30%' 等）当作没有确定宽度 */
export const pxOf = (v: number | string | undefined): number | undefined => {
  if (typeof v === 'number') return v
  if (typeof v === 'string' && /^\d+(\.\d+)?px$/.test(v.trim())) return parseFloat(v)
  return undefined
}

/**
 * 冻结列必须成块：左冻结在最前、右冻结在最后，中间放普通列。
 * 中间夹一列普通列的话，冻结列的 sticky 偏移会和它叠在一起（交界处错位、拖动时抖）。
 */
const groupFixed = (
  order: string[],
  fixed: Record<string, 'left' | 'right' | null>,
): string[] => {
  const left: string[] = []
  const mid: string[] = []
  const right: string[] = []
  for (const k of order) {
    const f = fixed[k]
    if (f === 'left') left.push(k)
    else if (f === 'right') right.push(k)
    else mid.push(k)
  }
  return [...left, ...mid, ...right]
}

const cloneState = (s: Partial<TableColumnState> | undefined): TableColumnState => {
  const base = emptyColumnState()
  if (!s) return base
  return {
    order: Array.isArray(s.order) ? [...s.order] : base.order,
    hidden: Array.isArray(s.hidden) ? [...s.hidden] : base.hidden,
    width: { ...(s.width ?? {}) },
    fixed: { ...(s.fixed ?? {}) },
  }
}

export interface UseColumnStateOptions {
  /** 列定义（props.columns） */
  columns: () => TableColumn[]
  /** localStorage key，返回空则不缓存 */
  storageKey: () => string | undefined
  /** 拖拽兜底最小列宽 */
  minColumnWidth: () => number
  /** 状态变化回调（用来 emit column-change） */
  onChange?: (state: TableColumnState) => void
}

/**
 * 列的运行时状态：顺序 / 显隐 / 列宽 / 冻结。
 *
 * 只记覆盖项，列定义仍然是 props.columns；缓存丢了也不会把表格弄坏。
 * 传了 storageKey 就自动读写 localStorage，写的时候节流 250ms。
 */
export function useColumnState(options: UseColumnStateOptions) {
  const state = ref<TableColumnState>(emptyColumnState())

  const storage = (): Storage | null => {
    if (typeof window === 'undefined') return null
    try {
      return window.localStorage
    } catch {
      // 隐私模式 / 被禁用时 localStorage 会抛错
      return null
    }
  }

  const read = () => {
    const key = options.storageKey()
    if (!key) return
    const raw = storage()?.getItem(key)
    if (!raw) return
    try {
      const next = cloneState(JSON.parse(raw) as Partial<TableColumnState>)
      // 旧版本可能存下了不连续的冻结顺序，加载时归一次位
      next.order = groupFixed(next.order, next.fixed)
      state.value = next
    } catch {
      // 坏数据（手改过 / 老版本格式）直接丢掉，用默认状态
    }
  }

  let saveTimer: ReturnType<typeof setTimeout> | undefined

  const flush = () => {
    const key = options.storageKey()
    if (!key) return
    try {
      storage()?.setItem(key, JSON.stringify(state.value))
    } catch {
      // 配额满了就静默放弃，不影响交互
    }
  }

  const scheduleSave = () => {
    if (!options.storageKey()) return
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(flush, 250)
  }

  const commit = (next: TableColumnState) => {
    state.value = next
    options.onChange?.(cloneState(next))
    scheduleSave()
  }

  /* ---------------- 派生 ---------------- */

  const hiddenSet = computed(() => new Set(state.value.hidden))

  /** 全部列，按用户排序；缓存里没有的列按 columns 原顺序接在后面 */
  const allColumns = computed<TableColumn[]>(() => {
    const cols = options.columns()
    const order = state.value.order
    if (!order.length) return cols
    const rank = new Map(order.map((k, i) => [k, i]))
    const fallback = order.length
    const baseIndex = new Map(cols.map((c, i) => [c.key, i]))
    return [...cols].sort((a, b) => {
      const ra = rank.get(a.key) ?? fallback + (baseIndex.get(a.key) ?? 0)
      const rb = rank.get(b.key) ?? fallback + (baseIndex.get(b.key) ?? 0)
      return ra - rb
    })
  })

  const visibleColumns = computed(() => allColumns.value.filter((c) => !hiddenSet.value.has(c.key)))

  /** 至少留一列，否则表格会变成空白 */
  const canHide = (col: TableColumn) =>
    (col.hideable ?? true) && visibleColumns.value.length > 1

  const widthOf = (col: TableColumn): number | undefined =>
    state.value.width[col.key] ?? pxOf(col.width)

  const minWidthOf = (col: TableColumn): number =>
    pxOf(col.minWidth) ?? options.minColumnWidth()

  /** 冻结：缓存里明确写过（含 null）就以缓存为准，否则用列定义 */
  const fixedOf = (col: TableColumn): 'left' | 'right' | undefined => {
    const override = state.value.fixed[col.key]
    if (override !== undefined) return override ?? undefined
    return col.fixed
  }

  /* ---------------- 变更 ---------------- */

  const setWidth = (key: string, width: number) => {
    if (state.value.width[key] === width) return
    commit({ ...state.value, width: { ...state.value.width, [key]: width } })
  }

  const toggleVisible = (key: string) => {
    const col = allColumns.value.find((c) => c.key === key)
    if (!col) return
    const hidden = state.value.hidden
    if (hiddenSet.value.has(key)) {
      commit({ ...state.value, hidden: hidden.filter((k) => k !== key) })
      return
    }
    if (!canHide(col)) return
    commit({ ...state.value, hidden: [...hidden, key] })
  }

  /**
   * 冻结 / 取消冻结。
   * 设成左（右）冻结时顺手把列挪进左侧（右侧）的冻结块 ——
   * 冻结列必须连续，中间夹一列普通列的话 sticky 偏移会和它叠在一起。
   */
  const setFixed = (key: string, fixed: 'left' | 'right' | null) => {
    const nextFixed = { ...state.value.fixed, [key]: fixed }
    if (fixed === null) {
      commit({ ...state.value, fixed: nextFixed })
      return
    }

    // 先把顺序补全：columns 增删过时 order 里可能缺列
    const order = state.value.order.length
      ? [...state.value.order]
      : allColumns.value.map((c) => c.key)
    for (const c of allColumns.value) if (!order.includes(c.key)) order.push(c.key)

    const rest = order.filter((k) => k !== key)
    let insertAt: number
    if (fixed === 'left') {
      insertAt = 0
      for (let i = 0; i < rest.length; i++) {
        if (nextFixed[rest[i]] === 'left') insertAt = i + 1
        else break
      }
    } else {
      insertAt = rest.length
      for (let i = rest.length - 1; i >= 0; i--) {
        if (nextFixed[rest[i]] === 'right') insertAt = i
        else break
      }
    }
    rest.splice(insertAt, 0, key)
    commit({ ...state.value, fixed: nextFixed, order: rest })
  }

  /** 点一下换一种冻结：不固定 → 左 → 右 → 不固定 */
  const cycleFixed = (col: TableColumn) => {
    const cur = fixedOf(col) ?? null
    setFixed(col.key, cur === null ? 'left' : cur === 'left' ? 'right' : null)
  }

  /** 把 fromKey 挪到 toKey 的位置（插在它前面） */
  const moveColumn = (fromKey: string, toKey: string) => {
    if (fromKey === toKey) return
    const keys = allColumns.value.map((c) => c.key)
    const from = keys.indexOf(fromKey)
    const to = keys.indexOf(toKey)
    if (from < 0 || to < 0) return
    keys.splice(to, 0, ...keys.splice(from, 1))
    // 拖完之后再归位，保证冻结列仍然连着
    commit({ ...state.value, order: groupFixed(keys, state.value.fixed) })
  }

  const reset = () => commit(emptyColumnState())

  /** 外部传入的初始 / 受控状态 */
  const apply = (next: Partial<TableColumnState> | undefined) => {
    if (!next) return
    const s = cloneState(next)
    s.order = groupFixed(s.order, s.fixed)
    state.value = s
  }

  const snapshot = () => cloneState(state.value)

  read()
  // 换了 storageKey（比如同一个组件切了不同的表）就重新读
  watch(() => options.storageKey(), read)
  onBeforeUnmount(() => {
    if (saveTimer) {
      clearTimeout(saveTimer)
      flush()
    }
  })

  return {
    state,
    allColumns,
    visibleColumns,
    hiddenSet,
    canHide,
    widthOf,
    minWidthOf,
    fixedOf,
    setWidth,
    toggleVisible,
    setFixed,
    cycleFixed,
    moveColumn,
    reset,
    apply,
    snapshot,
  }
}

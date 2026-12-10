export type TableAlign = 'left' | 'center' | 'right'

export interface TableColumn {
  /** 对应数据字段名，也是自定义单元格插槽名： #cell-{key} */
  key: string
  title: string
  width?: number | string
  minWidth?: number | string
  align?: TableAlign
  /** 内容超出省略 */
  ellipsis?: boolean
  /** 是否可排序 */
  sortable?: boolean
  /** 自定义渲染函数（比插槽更轻） */
  render?: (row: Record<string, unknown>, index: number) => string
  /** 固定列（left / right） */
  fixed?: 'left' | 'right'
  /** 空值占位 */
  placeholder?: string
  /** 是否允许在「列设置」里隐藏，默认 true */
  hideable?: boolean
  /** 卡片模式下是否展示这一列，默认 true */
  cardVisible?: boolean
  /** 卡片模式：这一列作为卡片标题（只取第一个） */
  cardTitle?: boolean
  /** 卡片模式：这一列当作正文，占满一行、不显示字段名 */
  cardBody?: boolean
}

/**
 * 用户调整过的列状态。
 *
 * 只存「覆盖项」：没出现在 order 里的列按 columns 原顺序排在后面，
 * 没出现在 width / fixed 里的列沿用列定义自己的值。
 * 这样 columns 增删列时缓存不会把新列弄丢。
 */
export interface TableColumnState {
  /** 列顺序（key 列表） */
  order: string[]
  /** 隐藏的列 key */
  hidden: string[]
  /** 拖拽后的列宽（px） */
  width: Record<string, number>
  /** 冻结覆盖：'left' / 'right' / null（明确不冻结） */
  fixed: Record<string, 'left' | 'right' | null>
}

export type SortOrder = 'asc' | 'desc' | null

export const emptyColumnState = (): TableColumnState => ({
  order: [],
  hidden: [],
  width: {},
  fixed: {},
})

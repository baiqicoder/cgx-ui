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
}

export type SortOrder = 'asc' | 'desc' | null

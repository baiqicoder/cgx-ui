/** 文案包：所有内置文案都从这里取，组件不再硬编码中文 */
export interface CgxLocale {
  /** 语言标识 */
  name: string
  /** Empty 默认描述 */
  empty: string
  /** Table 空数据 */
  tableEmpty: string
  /** Tree 空数据 */
  treeEmpty: string
  /** Select / TreeSelect 占位符 */
  selectPlaceholder: string
  /** 分页总数文案，{total} 会被替换 */
  paginationTotal: string
  /** 分页跳转文案 */
  paginationGoto: string
  /** 展开 / 收起（aria-label） */
  expand: string
  collapse: string
  /** 行展开 / 收起（Table aria-label） */
  expandRow: string
  collapseRow: string
  /** 确认 / 取消 */
  confirm: string
  cancel: string
  /** 加载中 */
  loading: string
}

export const zhCN: CgxLocale = {
  name: 'zh-CN',
  empty: '暂无数据',
  tableEmpty: '暂无数据',
  treeEmpty: '没有内容',
  selectPlaceholder: '请选择',
  paginationTotal: '共 {total} 条',
  paginationGoto: '前往',
  expand: '展开',
  collapse: '收起',
  expandRow: '展开行',
  collapseRow: '收起行',
  confirm: '确定',
  cancel: '取消',
  loading: '加载中',
}

export const enUS: CgxLocale = {
  name: 'en-US',
  empty: 'No data',
  tableEmpty: 'No data',
  treeEmpty: 'No data',
  selectPlaceholder: 'Please select',
  paginationTotal: '{total} in total',
  paginationGoto: 'Go to',
  expand: 'Expand',
  collapse: 'Collapse',
  expandRow: 'Expand row',
  collapseRow: 'Collapse row',
  confirm: 'OK',
  cancel: 'Cancel',
  loading: 'Loading',
}

export const LOCALES: Record<string, CgxLocale> = {
  'zh-CN': zhCN,
  'en-US': enUS,
}

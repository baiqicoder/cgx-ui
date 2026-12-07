export interface TreeNode {
  /** 唯一标识 */
  key: string | number
  label: string
  children?: TreeNode[]
  disabled?: boolean
  /** 是否禁用勾选（但仍可展开） */
  disableCheckbox?: boolean
  /** 图标名（内置 icon） */
  icon?: string
  /** 叶子节点标记，避免空 children 被当成可展开 */
  isLeaf?: boolean
  /** 附加数据 */
  [extra: string]: unknown
}

export interface FlatTreeNode {
  node: TreeNode
  key: string | number
  level: number
  parentKey: string | number | null
  /** 是否展开 */
  expanded: boolean
  /** 是否有子节点 */
  hasChildren: boolean
  /** 是否显示连接线 */
  lastChild: boolean
}

export type CheckState = 'checked' | 'indeterminate' | 'unchecked'

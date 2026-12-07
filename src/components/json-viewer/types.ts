/** JSON 值的类型（undefined 归到 null 一起显示） */
export type JsonValueType = 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null'

/** 展开后的一行，交给模板渲染 */
export interface JsonRow {
  /** 节点路径，例如 root.list[0].name */
  path: string
  /** 键名（数组是下标） */
  key: string
  /** 缩进层级 */
  depth: number
  type: JsonValueType
  /** 是否是容器（对象 / 数组），可以折叠 */
  expandable: boolean
  /** 当前是否展开 */
  expanded: boolean
  /** 容器里的子项数量 */
  count: number
  /** 是否是同级最后一个（用于画连接线） */
  last: boolean
  /** 标量已格式化的显示值，容器显示 {} / [] */
  value: string
  /** 原始值 */
  raw: unknown
}

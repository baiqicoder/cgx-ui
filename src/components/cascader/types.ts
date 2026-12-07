export interface CascaderOption {
  value: string | number
  label: string
  children?: CascaderOption[]
  disabled?: boolean
  /** 是否为叶子（避免空 children 被当作可展开） */
  isLeaf?: boolean
}

export type CascaderValue = string | number

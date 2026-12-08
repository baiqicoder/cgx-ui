/** 文档站共用的表格类型 */
export interface ApiRow {
  name: string
  type?: string
  def?: string
  desc?: string
  required?: boolean
}

export interface ApiCol {
  key: 'name' | 'type' | 'def' | 'desc'
  label: string
}

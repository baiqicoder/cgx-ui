export interface AnchorItem {
  /** 目标元素 id（不带 #） */
  href: string
  title: string
  /** 子项 */
  children?: AnchorItem[]
}

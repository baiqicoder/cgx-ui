import type { ComputedRef, InjectionKey, Ref } from 'vue'

export type MenuMode = 'vertical' | 'horizontal'

export interface MenuContext {
  mode: ComputedRef<MenuMode>
  /** 当前选中项 */
  active: Ref<string>
  /** 展开的子菜单 key */
  openKeys: Ref<string[]>
  collapsed: ComputedRef<boolean>
  accordion: ComputedRef<boolean>
  /** 当前层级（0 为根） */
  level: Ref<number>
  select: (key: string) => void
  toggleOpen: (key: string) => void
  isOpen: (key: string) => boolean
}

export const MENU_CONTEXT_KEY: InjectionKey<MenuContext> = Symbol('cgx-menu')

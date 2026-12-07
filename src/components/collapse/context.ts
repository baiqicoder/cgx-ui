import type { ComputedRef, InjectionKey, Ref } from 'vue'

export type CollapseValue = string | number

export interface CollapseContext {
  activeKeys: ComputedRef<CollapseValue[]>
  accordion: ComputedRef<boolean>
  bordered: ComputedRef<boolean>
  toggle: (name: CollapseValue) => void
  isActive: (name: CollapseValue) => boolean
  register: (name: Ref<CollapseValue>) => void
  unregister: (name: Ref<CollapseValue>) => void
}

export const COLLAPSE_CONTEXT_KEY: InjectionKey<CollapseContext> = Symbol('cgx-collapse')

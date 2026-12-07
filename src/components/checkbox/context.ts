import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { Value } from './types'

export const CHECKBOX_GROUP_KEY: InjectionKey<{
  value: ComputedRef<Value[]>
  disabled: ComputedRef<boolean>
  size: ComputedRef<'sm' | 'md' | 'lg' | undefined>
  toggle: (value: Value, checked: boolean) => void
}> = Symbol('cgx-checkbox-group')

export const RADIO_GROUP_KEY: InjectionKey<{
  value: Ref<Value | undefined>
  disabled: ComputedRef<boolean>
  size: ComputedRef<'sm' | 'md' | 'lg' | undefined>
  name: Ref<string>
  select: (value: Value) => void
}> = Symbol('cgx-radio-group')

export type { Value }

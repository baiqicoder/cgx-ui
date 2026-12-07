import type { ComputedRef, InjectionKey, Ref } from 'vue'

export type RadioValue = string | number | boolean

export interface RadioGroupContext {
  modelValue: ComputedRef<RadioValue | undefined>
  disabled: ComputedRef<boolean>
  size: Ref<'sm' | 'md' | 'lg'>
  isChecked: (value: RadioValue) => boolean
  select: (value: RadioValue) => void
}

export const RADIO_GROUP_KEY: InjectionKey<RadioGroupContext> = Symbol('CgxRadioGroup')

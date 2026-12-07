import type { ComputedRef, InjectionKey } from 'vue'

export interface FormRule {
  required?: boolean
  /** 最小长度 / 最小值 */
  min?: number
  /** 最大长度 / 最大值 */
  max?: number
  /** 长度必须完全相等 */
  len?: number
  pattern?: RegExp
  type?: 'string' | 'number' | 'email' | 'url' | 'array' | 'date'
  message?: string
  /** 自定义校验，返回 true 或错误信息 */
  validator?: (
    value: unknown,
    model: Record<string, unknown>,
  ) => boolean | string | Promise<boolean | string>
  /** 触发时机，默认 blur */
  trigger?: 'blur' | 'change'
}

export interface FormItemContext {
  prop?: string
  validate: (trigger?: string) => Promise<void>
  clearValidate: () => void
}

export interface FormContext {
  model: Record<string, unknown>
  rules: ComputedRef<Record<string, FormRule | FormRule[]>>
  labelWidth: ComputedRef<string | undefined>
  labelPosition: ComputedRef<'left' | 'right' | 'top'>
  size: ComputedRef<'sm' | 'md' | 'lg' | undefined>
  disabled: ComputedRef<boolean>
  requiredAsterisk: ComputedRef<boolean>
  registerItem: (item: FormItemContext) => void
  unregisterItem: (item: FormItemContext) => void
}

export const FORM_CONTEXT_KEY: InjectionKey<FormContext> = Symbol('cgx-form')
export const FORM_ITEM_KEY: InjectionKey<FormItemContext> = Symbol('cgx-form-item')

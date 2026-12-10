import { computed, getCurrentInstance, type ComputedRef } from 'vue'
import type { Value } from './types'

/**
 * 解析「本项代表的值」。
 *
 * value 的类型是 `boolean | string | number`。含 Boolean 的 prop 在没传时，
 * Vue 会把缺省值转成 `false` —— 于是 `props.value ?? props.label` 永远兜不到 label，
 * 布尔 v-model 的复选框 ownValue 就变成了 `false`，
 * `checked = modelValue === true || modelValue === false` 恒为 true，勾上之后再取消不掉。
 *
 * 所以这里判断的是「模板里到底有没有写 value」，而不是值是不是 null / undefined。
 * Checkbox 和 Radio 是同一个毛病，共用这一份。
 */
export function useOwnValue(props: {
  value?: Value
  label?: string | number
}): ComputedRef<Value> {
  const instance = getCurrentInstance()
  return computed<Value>(() => {
    const raw = instance?.vnode.props
    const hasValue = !!raw && Object.prototype.hasOwnProperty.call(raw, 'value')
    // 读一下 value / label，让 computed 能跟着它们的变化重算
    const v = props.value
    const l = props.label
    return hasValue ? (v as Value) : (l ?? '')
  })
}

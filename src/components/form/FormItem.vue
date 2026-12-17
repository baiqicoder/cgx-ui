<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { toArray } from '../../utils'
import { FORM_CONTEXT_KEY, FORM_ITEM_KEY, type FormRule } from './context'

defineOptions({ name: 'CgxFormItem' })

const props = withDefaults(
  defineProps<{
    /** model 里的字段名，支持 a.b.c 形式的路径 */
    prop?: string
    label?: string
    rules?: FormRule | FormRule[]
    required?: boolean
    help?: string
    /** 只显示错误，不显示帮助文字 */
    showMessage?: boolean
    labelWidth?: string | number
    /** 单独覆盖必填星号 */
    asterisk?: boolean
  }>(),
  { showMessage: true },
)

const { b, e, m, is, join } = useNamespace('form-item')
const { locale, t } = useLocale()
const form = inject(FORM_CONTEXT_KEY, null)

const error = ref('')
const validating = ref(false)

/** 支持 a.b.c 路径取值 */
const getValue = (): unknown => {
  if (!props.prop || !form) return undefined
  const path = props.prop.split('.')
  let cur: unknown = form.model
  for (const key of path) {
    if (cur === null || cur === undefined) return undefined
    cur = (cur as Record<string, unknown>)[key]
  }
  return cur
}

const labelPosition = computed(() => form?.labelPosition.value ?? 'right')
const resolvedLabelWidth = computed(() => {
  const w = props.labelWidth ?? form?.labelWidth.value
  if (w === undefined) return undefined
  return typeof w === 'number' ? `${w}px` : w
})

const rules = computed<FormRule[]>(() => {
  const own = toArray(props.rules)
  const fromForm = props.prop && form ? toArray(form.rules.value[props.prop]) : []
  const all = [...fromForm, ...own]
  if (props.required && !all.some((r) => r.required)) all.unshift({ required: true })
  return all
})

const isRequired = computed(
  () => (props.asterisk ?? form?.requiredAsterisk.value ?? true) && rules.value.some((r) => r.required),
)

const isEmpty = (v: unknown) => {
  if (v === undefined || v === null || v === '') return true
  if (Array.isArray(v) && v.length === 0) return true
  return false
}

const defaultMessage = (rule: FormRule, value: unknown): string => {
  const L = locale.value
  const label = props.label ?? props.prop ?? L.formThisField
  if (rule.required) return t(L.formRequired, { label })
  if (rule.type === 'email') return L.formEmail
  if (rule.type === 'url') return L.formUrl
  if (rule.type === 'number') return t(L.formNumber, { label })
  if (rule.len !== undefined) return t(L.formLen, { label, len: rule.len })
  if (rule.min !== undefined && rule.max !== undefined)
    return t(L.formRange, { label, min: rule.min, max: rule.max })
  if (rule.min !== undefined) return t(L.formMin, { label, min: rule.min })
  if (rule.max !== undefined) return t(L.formMax, { label, max: rule.max })
  if (rule.pattern) return t(L.formPattern, { label })
  void value
  return t(L.formInvalid, { label })
}

const runRule = async (rule: FormRule, value: unknown): Promise<string> => {
  if (rule.validator) {
    const result = await rule.validator(value, form?.model ?? {})
    if (result === true) return ''
    return typeof result === 'string' ? result : (rule.message ?? defaultMessage(rule, value))
  }

  if (rule.required && isEmpty(value)) return rule.message ?? defaultMessage(rule, value)
  if (isEmpty(value)) return ''

  if (rule.type === 'email') {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value))
    if (!ok) return rule.message ?? defaultMessage(rule, value)
  }
  if (rule.type === 'url') {
    const ok = /^(https?:\/\/)[^\s]+\.[^\s]+/i.test(String(value))
    if (!ok) return rule.message ?? defaultMessage(rule, value)
  }
  if (rule.type === 'number' && Number.isNaN(Number(value)))
    return rule.message ?? defaultMessage(rule, value)

  if (typeof value === 'string' || Array.isArray(value)) {
    const len = value.length
    if (rule.len !== undefined && len !== rule.len) return rule.message ?? defaultMessage(rule, value)
    if (rule.min !== undefined && len < rule.min) return rule.message ?? defaultMessage(rule, value)
    if (rule.max !== undefined && len > rule.max) return rule.message ?? defaultMessage(rule, value)
  }

  if (typeof value === 'number') {
    if (rule.min !== undefined && value < rule.min) return rule.message ?? defaultMessage(rule, value)
    if (rule.max !== undefined && value > rule.max) return rule.message ?? defaultMessage(rule, value)
  }

  if (rule.pattern && !rule.pattern.test(String(value)))
    return rule.message ?? defaultMessage(rule, value)

  return ''
}

const validate = async (trigger?: string): Promise<void> => {
  if (!props.prop || !form) return
  const applicable = trigger
    ? rules.value.filter((r) => !r.trigger || r.trigger === trigger || trigger === 'submit')
    : rules.value
  if (!applicable.length) return

  validating.value = true
  try {
    const value = getValue()
    for (const rule of applicable) {
      const msg = await runRule(rule, value)
      if (msg) {
        error.value = msg
        throw new Error(msg)
      }
    }
    error.value = ''
  } finally {
    validating.value = false
  }
}

const clearValidate = () => {
  error.value = ''
}

const onFocusout = () => {
  void validate('blur')
}

const onChange = () => {
  void validate('change')
}

const context = { prop: props.prop, validate, clearValidate }
onMounted(() => form?.registerItem(context))
onBeforeUnmount(() => form?.unregisterItem(context))

// prop 变化时清掉旧错误
watch(() => props.prop, clearValidate)

const classes = computed(() =>
  join(
    b(),
    m(labelPosition.value),
    is('error', !!error.value),
    is('validating', validating.value),
    is('required', isRequired.value),
  ),
)

const labelStyle = computed(() =>
  resolvedLabelWidth.value ? { width: resolvedLabelWidth.value } : {},
)
</script>

<template>
  <div :class="classes" @focusout="onFocusout" @change="onChange">
    <label v-if="label || $slots.label" :class="e('label')" :style="labelStyle">
      <span v-if="isRequired" :class="e('asterisk')" aria-hidden="true">*</span>
      <slot name="label">{{ label }}</slot>
    </label>

    <div :class="e('content')">
      <div :class="e('control')">
        <slot />
      </div>
      <transition name="cgx-fade">
        <p v-if="showMessage && error" :class="e('error')" role="alert">{{ error }}</p>
        <p v-else-if="help" :class="e('help')">{{ help }}</p>
      </transition>
    </div>
  </div>
</template>

<style>
.cgx-form-item {
  display: flex;
  gap: var(--cgx-space-3);
  align-items: flex-start;
}

.cgx-form-item--top {
  flex-direction: column;
  gap: 6px;
}

.cgx-form-item--right .cgx-form-item__label {
  justify-content: flex-end;
  text-align: right;
}

.cgx-form-item--left .cgx-form-item__label {
  justify-content: flex-start;
  text-align: left;
}

.cgx-form-item__label {
  display: flex;
  align-items: center;
  flex: none;
  gap: 2px;
  min-height: var(--cgx-control-height-md);
  padding-top: 0;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-2);
  line-height: 1.4;
}

.cgx-form-item--top .cgx-form-item__label {
  min-height: 0;
  justify-content: flex-start;
  text-align: left;
  width: auto !important;
}

.cgx-form-item__asterisk {
  color: var(--cgx-color-danger);
  font-size: var(--cgx-font-size-md);
  line-height: 1;
}

.cgx-form-item__content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cgx-form-item__control {
  display: flex;
  align-items: center;
  min-width: 0;
}

.cgx-form-item__error,
.cgx-form-item__help {
  margin: 0;
  font-size: var(--cgx-font-size-xs);
  line-height: 1.4;
}

.cgx-form-item__error {
  color: var(--cgx-color-danger);
}

.cgx-form-item__help {
  color: var(--cgx-color-text-3);
}

.cgx-form-item.cgx-is-error .cgx-input,
.cgx-form-item.cgx-is-error .cgx-select__trigger {
  border-color: var(--cgx-color-danger);
}
</style>

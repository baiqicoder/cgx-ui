<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { FORM_CONTEXT_KEY, type FormItemContext, type FormRule } from './context'

defineOptions({ name: 'CgxForm' })

const props = withDefaults(
  defineProps<{
    model: Record<string, unknown>
    rules?: Record<string, FormRule | FormRule[]>
    labelWidth?: string | number
    labelPosition?: 'left' | 'right' | 'top'
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    /** 校验失败时滚动到第一个错误项 */
    scrollToError?: boolean
    /** 必填项显示星号 */
    requiredAsterisk?: boolean
  }>(),
  { labelPosition: 'right', scrollToError: true, requiredAsterisk: true },
)

const emit = defineEmits<{
  (e: 'submit', event: Event): void
  (e: 'validate', prop: string | undefined, valid: boolean, message: string): void
}>()

const { b } = useNamespace('form')
const { locale } = useLocale()

const items = ref<FormItemContext[]>([])
/** 挂载时的初始值快照，resetFields 用 */
const initial = ref<Record<string, unknown>>({})
let snapshotTaken = false

const takeSnapshot = () => {
  if (snapshotTaken) return
  snapshotTaken = true
  const out: Record<string, unknown> = {}
  for (const key of Object.keys(props.model)) {
    const v = props.model[key]
    out[key] = Array.isArray(v) ? [...v] : v
  }
  initial.value = out
}

const labelWidth = computed<string | undefined>(() => {
  const w = props.labelWidth
  if (w === undefined) return undefined
  return typeof w === 'number' ? `${w}px` : w
})

provide(FORM_CONTEXT_KEY, {
  model: props.model,
  rules: computed(() => props.rules ?? {}),
  labelWidth,
  labelPosition: computed(() => props.labelPosition),
  size: computed(() => props.size),
  disabled: computed(() => !!props.disabled),
  requiredAsterisk: computed(() => props.requiredAsterisk),
  registerItem: (item: FormItemContext) => {
    takeSnapshot()
    items.value.push(item)
  },
  unregisterItem: (item: FormItemContext) => {
    const idx = items.value.indexOf(item)
    if (idx > -1) items.value.splice(idx, 1)
  },
})

/** 校验全部字段 */
const validate = async (): Promise<boolean> => {
  const results = await Promise.allSettled(items.value.map((item) => item.validate('submit')))
  const failed = results.find((r) => r.status === 'rejected') as
    | PromiseRejectedResult
    | undefined

  if (failed) {
    const message = String(failed.reason?.message ?? failed.reason ?? locale.value.formFailed)
    emit('validate', undefined, false, message)
    if (props.scrollToError && typeof document !== 'undefined') {
      const el = document.querySelector('.cgx-form-item.cgx-is-error')
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    return false
  }
  emit('validate', undefined, true, '')
  return true
}

/** 校验单个字段 */
const validateField = async (prop: string): Promise<boolean> => {
  const target = items.value.find((i) => i.prop === prop)
  if (!target) return true
  try {
    await target.validate('submit')
    return true
  } catch {
    return false
  }
}

const clearValidate = () => {
  for (const item of items.value) item.clearValidate()
}

/** 还原到挂载时的初始值 */
const resetFields = () => {
  for (const key of Object.keys(props.model)) {
    if (key in initial.value) props.model[key] = initial.value[key]
  }
  clearValidate()
}

const onSubmit = (event: Event) => {
  event.preventDefault()
  emit('submit', event)
}

defineExpose({ validate, validateField, clearValidate, resetFields })
</script>

<template>
  <form :class="b()" novalidate @submit="onSubmit">
    <slot />
  </form>
</template>

<style>
.cgx-form {
  display: flex;
  flex-direction: column;
  gap: var(--cgx-space-4);
  width: 100%;
}
</style>

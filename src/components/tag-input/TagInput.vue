<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxTagInput' })

const props = withDefaults(
  defineProps<{
    modelValue?: string[]
    placeholder?: string
    /** 最多几个标签 */
    maxCount?: number
    /** 单个标签最大字符数 */
    maxlength?: number
    /** 提交分隔符（字符），回车始终有效 */
    delimiters?: string[]
    allowDuplicate?: boolean
    /** 失焦时提交未完成的输入 */
    addOnBlur?: boolean
    /** 返回 false 或字符串则不添加，字符串作为错误提示 */
    validator?: (value: string) => boolean | string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    readonly?: boolean
    clearable?: boolean
    status?: 'default' | 'error'
    tagType?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
    name?: string
  }>(),
  {
    modelValue: () => [],
    placeholder: undefined,
    delimiters: () => [',', '，', ';', '；'],
    allowDuplicate: false,
    addOnBlur: true,
    size: 'md',
    clearable: true,
    status: 'default',
    tagType: 'default',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void
  (e: 'change', value: string[]): void
  (e: 'add', value: string): void
  (e: 'remove', value: string, index: number): void
  (e: 'exceed', value: string): void
  (e: 'clear'): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
}>()

const { b, e, m, is, join } = useNamespace('tag-input')
const { locale, t } = useLocale()
/** 没传 placeholder 时用文案包里的 */
const placeholder = computed(() => props.placeholder ?? locale.value.tagPlaceholder)

const inputRef = ref<HTMLInputElement | null>(null)
const draft = ref('')
const focused = ref(false)
const composing = ref(false)
const error = ref('')

/** 本地副本：一次粘贴可能要连续提交多个标签，不能依赖 props 的异步回流 */
const localTags = ref<string[]>([...props.modelValue])

watch(
  () => props.modelValue,
  (v) => {
    localTags.value = [...(v ?? [])]
  },
  { deep: true },
)

const tags = computed(() => localTags.value)

const commitList = (next: string[]) => {
  localTags.value = next
  emit('update:modelValue', next)
  emit('change', next)
}

/** 添加一个标签，返回是否成功 */
const add = (raw: string): boolean => {
  const value = raw.trim()
  if (!value) return false

  if (props.maxlength && value.length > props.maxlength) {
    error.value = t(locale.value.tagMaxLength, { max: props.maxlength })
    return false
  }
  if (!props.allowDuplicate && localTags.value.includes(value)) {
    error.value = ''
    return false
  }
  if (props.maxCount && localTags.value.length >= props.maxCount) {
    error.value = t(locale.value.tagMaxCount, { max: props.maxCount })
    emit('exceed', value)
    return false
  }
  if (props.validator) {
    const result = props.validator(value)
    if (result !== true) {
      error.value = typeof result === 'string' ? result : locale.value.invalid
      return false
    }
  }

  error.value = ''
  commitList([...localTags.value, value])
  emit('add', value)
  return true
}

/** 把一段文本按分隔符切开，逐个提交，返回剩下的尾巴 */
const drain = (raw: string): string => {
  let rest = raw
  // 防止死循环：极端输入下最多切 64 次
  for (let guard = 0; guard < 64; guard++) {
    let hitIndex = -1
    let hitLen = 0
    for (const d of props.delimiters) {
      if (!d) continue
      const i = rest.indexOf(d)
      if (i >= 0 && (hitIndex === -1 || i < hitIndex)) {
        hitIndex = i
        hitLen = d.length
      }
    }
    if (hitIndex < 0) break

    const head = rest.slice(0, hitIndex)
    rest = rest.slice(hitIndex + hitLen)
    if (head.trim()) add(head)
  }
  return rest
}

const onInput = (event: Event) => {
  const raw = (event.target as HTMLInputElement).value
  if (composing.value) {
    draft.value = raw
    return
  }
  draft.value = drain(raw)
  // 切出来的内容可能比输入框里的少，需要手动同步 DOM
  nextTick(() => {
    if (inputRef.value && inputRef.value.value !== draft.value) {
      inputRef.value.value = draft.value
    }
  })
}

const onCompositionEnd = (event: CompositionEvent) => {
  composing.value = false
  draft.value = drain((event.target as HTMLInputElement).value)
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter') {
    event.preventDefault()
    if (draft.value.trim()) {
      add(draft.value)
      draft.value = ''
    }
    return
  }
  if (event.key === 'Backspace' && !draft.value && tags.value.length) {
    event.preventDefault()
    remove(tags.value.length - 1)
  }
}

const remove = (index: number) => {
  if (props.disabled || props.readonly) return
  const value = tags.value[index]
  commitList(tags.value.filter((_, i) => i !== index))
  emit('remove', value, index)
  error.value = ''
}

const clear = () => {
  if (props.disabled || props.readonly) return
  draft.value = ''
  error.value = ''
  commitList([])
  emit('clear')
}

const focusInput = () => {
  if (props.disabled || props.readonly) return
  inputRef.value?.focus()
}

const onFocus = (event: FocusEvent) => {
  focused.value = true
  emit('focus', event)
}

const onBlur = (event: FocusEvent) => {
  focused.value = false
  if (props.addOnBlur && draft.value.trim()) {
    add(draft.value)
    draft.value = ''
  }
  emit('blur', event)
}

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    m(`status-${error.value ? 'error' : props.status}`),
    is('focused', focused.value),
    is('disabled', props.disabled),
  ),
)

defineExpose({ focus: focusInput, clear })
</script>

<template>
  <div :class="classes" @click="focusInput">
    <div :class="e('box')">
      <span
        v-for="(tag, index) in tags"
        :key="`${tag}-${index}`"
        :class="join(e('tag'), m(`tag-${tagType}`))"
      >
        <span :class="e('tag-text')">{{ tag }}</span>
        <button
          v-if="!disabled && !readonly"
          type="button"
          :class="e('tag-close')"
          :aria-label="locale.remove"
          @click.stop="remove(index)"
        >
          <CgxIcon name="close" :size="9" :stroke-width="2.6" />
        </button>
      </span>

      <input
        ref="inputRef"
        :class="e('input')"
        :value="draft"
        :placeholder="tags.length ? '' : placeholder"
        :disabled="disabled"
        :readonly="readonly"
        @input="onInput"
        @keydown="onKeydown"
        @focus="onFocus"
        @blur="onBlur"
        @compositionstart="composing = true"
        @compositionend="onCompositionEnd"
      />

      <button
        v-if="clearable && tags.length && !disabled && !readonly"
        type="button"
        :class="e('clear')"
        :aria-label="locale.clear"
        tabindex="-1"
        @click.stop="clear"
      >
        <CgxIcon name="close" :size="11" :stroke-width="2.4" />
      </button>
    </div>

    <p v-if="error" :class="e('error')">{{ error }}</p>

    <input v-if="name" type="hidden" :name="name" :value="tags.join(',')" />
  </div>
</template>

<style>
.cgx-tag-input {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  font-family: var(--cgx-font-body);
}

.cgx-tag-input__box {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  min-height: var(--cgx-control-height-md);
  padding: 4px 8px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  cursor: text;
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-tag-input:not(.cgx-is-disabled) .cgx-tag-input__box:hover {
  border-color: var(--cgx-color-border-strong);
}

.cgx-tag-input.cgx-is-focused .cgx-tag-input__box {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-tag-input--status-error .cgx-tag-input__box {
  border-color: var(--cgx-color-danger);
}

.cgx-tag-input.cgx-is-disabled .cgx-tag-input__box {
  background: var(--cgx-color-surface-2);
  opacity: 0.68;
  cursor: not-allowed;
}

.cgx-tag-input--sm .cgx-tag-input__box {
  min-height: var(--cgx-control-height-sm);
  padding: 2px 6px;
}

.cgx-tag-input--lg .cgx-tag-input__box {
  min-height: var(--cgx-control-height-lg);
  padding: 6px 10px;
}

.cgx-tag-input__tag {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  max-width: 100%;
  height: 22px;
  padding: 0 4px 0 7px;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
}

.cgx-tag-input__tag--tag-primary {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  border-color: var(--cgx-color-primary-border);
}

.cgx-tag-input__tag--tag-success {
  color: var(--cgx-color-success);
  background: color-mix(in srgb, var(--cgx-color-success) 12%, transparent);
  border-color: color-mix(in srgb, var(--cgx-color-success) 34%, transparent);
}

.cgx-tag-input__tag--tag-warning {
  color: var(--cgx-color-warning);
  background: color-mix(in srgb, var(--cgx-color-warning) 14%, transparent);
  border-color: color-mix(in srgb, var(--cgx-color-warning) 36%, transparent);
}

.cgx-tag-input__tag--tag-danger {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
  border-color: color-mix(in srgb, var(--cgx-color-danger) 34%, transparent);
}

.cgx-tag-input__tag-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-tag-input__tag-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 13px;
  height: 13px;
  padding: 0;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  opacity: 0.55;
}

.cgx-tag-input__tag-close:hover {
  opacity: 1;
  background: color-mix(in srgb, currentColor 20%, transparent);
}

.cgx-tag-input__input {
  flex: 1;
  min-width: 80px;
  height: 24px;
  padding: 0 2px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text);
  background: transparent;
  border: 0;
  outline: none;
}

.cgx-tag-input__input::placeholder {
  color: var(--cgx-color-text-3);
}

.cgx-tag-input__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 15px;
  height: 15px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface-2);
  border: 0;
  border-radius: 50%;
  cursor: pointer;
}

.cgx-tag-input__clear:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}

.cgx-tag-input__error {
  margin: 0;
  font-size: var(--cgx-font-size-xs);
  line-height: 1.4;
  color: var(--cgx-color-danger);
}
</style>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxCopyText' })

const props = withDefaults(
  defineProps<{
    /** 要复制的文本 */
    text?: string
    /** 显示文字，缺省显示 text */
    label?: string
    size?: 'sm' | 'md' | 'lg'
    type?: 'default' | 'primary'
    showIcon?: boolean
    disabled?: boolean
    /** 成功后多久恢复原样（ms） */
    duration?: number
    successText?: string
    errorText?: string
  }>(),
  {
    size: 'md',
    type: 'default',
    showIcon: true,
    duration: 1800,
    successText: undefined,
    errorText: undefined,
  },
)

const emit = defineEmits<{
  (e: 'copy', ok: boolean, text: string): void
  (e: 'error', error: unknown): void
}>()

const { b, e, m, is, join } = useNamespace('copy-text')
const { locale, t } = useLocale()

const state = ref<'idle' | 'done' | 'fail'>('idle')
let timer: ReturnType<typeof setTimeout> | null = null

/** clipboard API 不可用（http 页面 / 老浏览器）时的兜底 */
const fallbackCopy = (text: string): boolean => {
  if (typeof document === 'undefined') return false
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.style.position = 'fixed'
  ta.style.top = '-9999px'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  document.body.removeChild(ta)
  return ok
}

const copy = async () => {
  if (props.disabled) return
  const text = props.text ?? ''
  if (!text) return

  let ok = false
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      ok = true
    } else {
      ok = fallbackCopy(text)
    }
  } catch (err) {
    ok = fallbackCopy(text)
    if (!ok) emit('error', err)
  }

  state.value = ok ? 'done' : 'fail'
  emit('copy', ok, text)

  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    state.value = 'idle'
  }, props.duration)
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})

const icon = computed(() => {
  if (state.value === 'done') return 'check'
  if (state.value === 'fail') return 'error'
  return 'copy'
})

const display = computed(() => {
  if (state.value === 'done') return props.successText ?? locale.value.copied
  if (state.value === 'fail') return props.errorText ?? locale.value.copyFailed
  return props.label ?? props.text ?? ''
})

const classes = computed(() =>
  join(b(), m(props.size), m(props.type), m(state.value), is('disabled', props.disabled)),
)
</script>

<template>
  <button type="button" :class="classes" :disabled="disabled" :aria-label="t(locale.copyLabel, { text: text ?? '' })" @click="copy">
    <CgxIcon v-if="showIcon" :name="icon" :size="size === 'lg' ? 15 : 13" :stroke-width="1.9" />
    <span :class="e('label')">{{ display }}</span>
  </button>
</template>

<style>
.cgx-copy-text {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  padding: 2px 6px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text-2);
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-copy-text:hover:not(.cgx-is-disabled) {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  border-color: var(--cgx-color-primary-border);
}

.cgx-copy-text:focus-visible {
  outline: none;
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-copy-text.cgx-is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.cgx-copy-text--sm {
  font-size: var(--cgx-font-size-xs);
  padding: 1px 4px;
}

.cgx-copy-text--lg {
  font-size: var(--cgx-font-size-lg);
  padding: 4px 9px;
}

.cgx-copy-text--primary {
  color: var(--cgx-color-primary);
}

.cgx-copy-text--done {
  color: var(--cgx-color-success);
  background: color-mix(in srgb, var(--cgx-color-success) 12%, transparent);
  border-color: color-mix(in srgb, var(--cgx-color-success) 32%, transparent);
}

.cgx-copy-text--fail {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
  border-color: color-mix(in srgb, var(--cgx-color-danger) 32%, transparent);
}

.cgx-copy-text__label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useFloating } from '../../composables/use-floating'
import { useClickOutside } from '../../composables/use-click-outside'
import { useEscapeKey } from '../../composables/use-overlay'
import CgxAvatar from '../avatar/Avatar.vue'
import type { MentionOption } from './types'

defineOptions({ name: 'CgxMentions', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    modelValue?: string
    /** 候选列表 */
    options?: MentionOption[]
    /** 触发字符 */
    prefix?: string
    placeholder?: string
    rows?: number
    disabled?: boolean
    readonly?: boolean
    maxlength?: number
    /** 最多显示几条候选 */
    limit?: number
    /** 远程搜索 */
    fetch?: (keyword: string) => Promise<MentionOption[]>
    debounce?: number
    emptyText?: string
    status?: 'default' | 'error'
    name?: string
    /** 自动高度 */
    autosize?: boolean
  }>(),
  {
    options: () => [],
    prefix: '@',
    placeholder: undefined,
    rows: 3,
    limit: 8,
    debounce: 240,
    emptyText: undefined,
    status: 'default',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'input', value: string): void
  (e: 'select', option: MentionOption): void
  (e: 'search', keyword: string, prefix: string): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
}>()

const { b, e, m, is, join } = useNamespace('mentions')
const { locale } = useLocale()
/** 占位符 / 空态文案没传时用文案包里的 */
const placeholder = computed(() => props.placeholder ?? locale.value.mentionPlaceholder)
const emptyText = computed(() => props.emptyText ?? locale.value.mentionEmpty)

const rootRef = ref<HTMLElement | null>(null)
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)

const open = ref(false)
const keyword = ref('')
const highlight = ref(0)
const loading = ref(false)
const remoteItems = ref<MentionOption[]>([])
/** 记录 @ 在文本中的位置，插入时用来替换 */
const triggerIndex = ref(-1)

const text = ref(props.modelValue ?? '')

watch(
  () => props.modelValue,
  (v) => {
    if ((v ?? '') !== text.value) text.value = v ?? ''
  },
)

const localItems = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const all = props.options
  const filtered = kw
    ? all.filter(
        (o) =>
          o.value.toLowerCase().includes(kw) ||
          (o.label ?? '').toLowerCase().includes(kw),
      )
    : all
  return filtered.slice(0, props.limit)
})

const items = computed(() => (props.fetch ? remoteItems.value : localItems.value))

const floating = useFloating({
  reference: rootRef,
  floating: panelRef,
  placement: 'bottom-start',
  visible: () => open.value,
  matchWidth: true,
  offset: 4,
})

const panelStyle = computed(() => floating.floatingStyle.value)

useClickOutside([rootRef, panelRef], () => (open.value = false), () => open.value)
useEscapeKey(() => (open.value = false), () => open.value)

let timer: ReturnType<typeof setTimeout> | null = null
let reqId = 0

const runFetch = (kw: string) => {
  if (!props.fetch) return
  const id = ++reqId
  loading.value = true
  props
    .fetch(kw)
    .then((list) => {
      if (id !== reqId) return
      remoteItems.value = list.slice(0, props.limit)
    })
    .catch(() => {
      if (id === reqId) remoteItems.value = []
    })
    .finally(() => {
      if (id === reqId) loading.value = false
    })
}

/**
 * 解析光标前的文本，判断是否处于 @ 触发状态。
 * 规则：从光标往前找 prefix，中间不能有空白或换行。
 */
const detectTrigger = () => {
  const el = textareaRef.value
  if (!el) return
  const caret = el.selectionStart ?? 0
  const before = text.value.slice(0, caret)
  const idx = before.lastIndexOf(props.prefix)
  if (idx === -1) {
    open.value = false
    triggerIndex.value = -1
    return
  }
  const fragment = before.slice(idx + props.prefix.length)
  if (/[\s\n]/.test(fragment)) {
    open.value = false
    triggerIndex.value = -1
    return
  }
  triggerIndex.value = idx
  keyword.value = fragment
  highlight.value = 0
  open.value = true

  if (props.fetch) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      emit('search', fragment, props.prefix)
      runFetch(fragment)
    }, props.debounce)
  }
}

const onInput = (event: Event) => {
  text.value = (event.target as HTMLTextAreaElement).value
  emit('update:modelValue', text.value)
  emit('input', text.value)
  detectTrigger()
}

const resize = () => {
  const el = textareaRef.value
  if (!el || !props.autosize) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 220)}px`
}

/** 插入选中的提及项，替换掉 @xxx 片段 */
const choose = (option: MentionOption) => {
  if (option.disabled) return
  const el = textareaRef.value
  const caret = el?.selectionStart ?? text.value.length
  const start = triggerIndex.value >= 0 ? triggerIndex.value : caret
  const inserted = `${props.prefix}${option.value} `
  const next = text.value.slice(0, start) + inserted + text.value.slice(caret)

  text.value = next
  emit('update:modelValue', next)
  emit('select', option)
  open.value = false
  triggerIndex.value = -1

  nextTick(() => {
    const pos = start + inserted.length
    el?.focus()
    el?.setSelectionRange(pos, pos)
    resize()
  })
}

const move = (delta: number) => {
  const total = items.value.length
  if (!total) return
  let next = highlight.value
  for (let i = 0; i < total; i++) {
    next = (next + delta + total) % total
    if (!items.value[next].disabled) break
  }
  highlight.value = next
}

const onKeydown = (event: KeyboardEvent) => {
  if (!open.value) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    move(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    move(-1)
  } else if (event.key === 'Enter') {
    const item = items.value[highlight.value]
    if (item) {
      event.preventDefault()
      choose(item)
    }
  } else if (event.key === 'Escape') {
    open.value = false
  }
}

const onFocus = (event: FocusEvent) => emit('focus', event)
const onBlur = (event: FocusEvent) => {
  // 让点击候选先于 blur 生效
  setTimeout(() => (open.value = false), 120)
  emit('blur', event)
}

const classes = computed(() =>
  join(
    b(),
    m(`status-${props.status}`),
    is('open', open.value),
    is('disabled', props.disabled),
  ),
)

defineExpose({
  focus: () => textareaRef.value?.focus(),
  blur: () => textareaRef.value?.blur(),
})
</script>

<template>
  <div v-bind="$attrs" ref="rootRef" :class="classes">
    <textarea
      ref="textareaRef"
      :class="e('inner')"
      :value="text"
      :placeholder="placeholder"
      :rows="rows"
      :disabled="disabled"
      :readonly="readonly"
      :maxlength="maxlength"
      :name="name"
      @input="onInput"
      @keydown="onKeydown"
      @focus="onFocus"
      @blur="onBlur"
    />

    <span v-if="maxlength" :class="e('count')">{{ text.length }}/{{ maxlength }}</span>
  </div>

  <Teleport to="body">
    <transition name="cgx-zoom">
      <div
        v-if="open && (items.length || loading)"
        ref="panelRef"
        :class="b('panel')"
        :style="panelStyle"
        role="listbox"
      >
        <div v-if="loading" :class="b('loading')">
          <span :class="b('spinner')" aria-hidden="true" />
          {{ locale.searching }}
        </div>

        <template v-else>
          <div
            v-for="(item, index) in items"
            :key="item.value"
            :class="
              join(
                b('option'),
                is('highlight', index === highlight),
                is('disabled', item.disabled),
              )
            "
            role="option"
            :aria-selected="index === highlight"
            @mousedown.prevent
            @click="choose(item)"
            @mouseenter="highlight = index"
          >
            <CgxAvatar v-if="item.avatar" :src="item.avatar" :alt="item.label ?? item.value" size="sm" />
            <span :class="b('option-body')">
              <span :class="b('option-label')">{{ item.label ?? item.value }}</span>
              <span v-if="item.description" :class="b('option-desc')">{{ item.description }}</span>
            </span>
          </div>

          <div v-if="!items.length" :class="b('empty')">{{ emptyText }}</div>
        </template>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-mentions {
  --cgx-mentions-border: var(--cgx-color-border);

  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-mentions-border);
  border-radius: var(--cgx-radius-md);
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-mentions:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-mentions.cgx-is-open {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-mentions.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.66;
}

.cgx-mentions--status-error {
  --cgx-mentions-border: var(--cgx-color-danger);
}

.cgx-mentions__inner {
  width: 100%;
  padding: 9px 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  line-height: 1.6;
  color: var(--cgx-color-text);
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-md);
  outline: none;
  resize: vertical;
}

.cgx-mentions__inner::placeholder {
  color: var(--cgx-color-text-3);
}

.cgx-mentions__count {
  align-self: flex-end;
  padding: 0 10px 6px;
  font-family: var(--cgx-font-mono);
  font-size: 11px;
  color: var(--cgx-color-text-3);
  font-variant-numeric: tabular-nums;
}

.cgx-mentions__panel {
  z-index: var(--cgx-z-dropdown);
  padding: 5px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
  overflow: hidden;
}

.cgx-mentions__option {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 38px;
  padding: 4px 10px;
  color: var(--cgx-color-text);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-mentions__option.cgx-is-highlight {
  background: var(--cgx-color-surface-hover);
}

.cgx-mentions__option.cgx-is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cgx-mentions__option-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 1px;
}

.cgx-mentions__option-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-mentions__option-desc {
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.cgx-mentions__empty,
.cgx-mentions__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 18px 12px;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
}

.cgx-mentions__spinner {
  width: 12px;
  height: 12px;
  border: 1.6px solid var(--cgx-color-border-strong);
  border-top-color: var(--cgx-color-primary);
  border-radius: 50%;
  animation: cgx-mentions-spin 0.7s linear infinite;
}

@keyframes cgx-mentions-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useFloating } from '../../composables/use-floating'
import { useClickOutside } from '../../composables/use-click-outside'
import { useEscapeKey } from '../../composables/use-overlay'
import CgxIcon from '../icon/Icon.vue'
import type { AutocompleteItem } from './types'

defineOptions({ name: 'CgxAutocomplete', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    modelValue?: string
    /** 静态候选 */
    options?: Array<AutocompleteItem | string>
    /** 远程获取候选 */
    fetch?: (keyword: string) => Promise<Array<AutocompleteItem | string>>
    placeholder?: string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    clearable?: boolean
    /** 防抖（ms） */
    debounce?: number
    /** 无结果文字 */
    emptyText?: string
    /** 最多显示几条 */
    limit?: number
    status?: 'default' | 'error'
    name?: string
  }>(),
  {
    options: () => [],
    placeholder: undefined,
    size: 'md',
    clearable: true,
    debounce: 260,
    emptyText: undefined,
    limit: 8,
    status: 'default',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'input', value: string): void
  (e: 'select', item: AutocompleteItem): void
  (e: 'search', keyword: string): void
  (e: 'clear'): void
}>()

const { b, e, m, is, join } = useNamespace('autocomplete')
const { locale } = useLocale()
/** 占位符 / 空态文案没传时用文案包里的 */
const placeholder = computed(() => props.placeholder ?? locale.value.autoPlaceholder)
const emptyText = computed(() => props.emptyText ?? locale.value.autoEmpty)

const rootRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)

const open = ref(false)
const keyword = ref(props.modelValue ?? '')
const loading = ref(false)
const highlight = ref(-1)
const remoteItems = ref<AutocompleteItem[]>([])

const normalize = (list: Array<AutocompleteItem | string>): AutocompleteItem[] =>
  list.map((it) => (typeof it === 'string' ? { value: it } : it))

const localItems = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const all = normalize(props.options)
  const filtered = kw
    ? all.filter(
        (it) =>
          it.value.toLowerCase().includes(kw) || (it.label ?? '').toLowerCase().includes(kw),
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
  offset: 6,
})

const panelStyle = computed(() => floating.floatingStyle.value)

useClickOutside([rootRef, panelRef], () => {
  open.value = false
}, () => open.value)
useEscapeKey(() => {
  open.value = false
}, () => open.value)

let timer: ReturnType<typeof setTimeout> | null = null
let requestId = 0

const runFetch = (kw: string) => {
  if (!props.fetch) return
  const id = ++requestId
  loading.value = true
  props
    .fetch(kw)
    .then((list) => {
      if (id !== requestId) return // 丢弃过期响应
      remoteItems.value = normalize(list).slice(0, props.limit)
    })
    .catch(() => {
      if (id === requestId) remoteItems.value = []
    })
    .finally(() => {
      if (id === requestId) loading.value = false
    })
}

const onInput = (event: Event) => {
  const value = (event.target as HTMLInputElement).value
  keyword.value = value
  emit('update:modelValue', value)
  emit('input', value)
  open.value = true
  highlight.value = -1

  if (props.fetch) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      emit('search', value)
      runFetch(value)
    }, props.debounce)
  }
}

const choose = (item: AutocompleteItem) => {
  if (item.disabled) return
  keyword.value = item.value
  emit('update:modelValue', item.value)
  emit('select', item)
  open.value = false
  nextTick(() => inputRef.value?.focus())
}

const clear = () => {
  keyword.value = ''
  emit('update:modelValue', '')
  emit('clear')
  open.value = false
  inputRef.value?.focus()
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
  if (props.disabled) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (!open.value) open.value = true
    else move(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (!open.value) open.value = true
    else move(-1)
  } else if (event.key === 'Enter') {
    const item = items.value[highlight.value]
    if (open.value && item) {
      event.preventDefault()
      choose(item)
    }
  } else if (event.key === 'Escape') {
    open.value = false
  }
}

watch(
  () => props.modelValue,
  (v) => {
    if (v !== keyword.value) keyword.value = v ?? ''
  },
)

const onFocus = () => {
  if (!props.disabled) open.value = true
}

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    m(`status-${props.status}`),
    is('open', open.value),
    is('disabled', props.disabled),
  ),
)

defineExpose({ focus: () => inputRef.value?.focus(), blur: () => inputRef.value?.blur() })
</script>

<template>
  <div v-bind="$attrs" ref="rootRef" :class="classes" role="combobox" :aria-expanded="open">
    <CgxIcon name="search" :size="15" :class="e('icon')" />

    <input
      ref="inputRef"
      :class="e('input')"
      :value="keyword"
      :placeholder="placeholder"
      :disabled="disabled"
      :name="name"
      :aria-label="placeholder"
      autocomplete="off"
      @input="onInput"
      @focus="onFocus"
      @keydown="onKeydown"
    />

    <button
      v-if="clearable && keyword"
      type="button"
      :class="e('clear')"
      :aria-label="locale.clear"
      tabindex="-1"
      @mousedown.prevent
      @click="clear"
    >
      <CgxIcon name="close" :size="11" :stroke-width="2.4" />
    </button>
  </div>

  <Teleport to="body">
    <transition name="cgx-zoom">
      <div
        v-if="open && (items.length || loading || keyword)"
        ref="panelRef"
        :class="b('panel')"
        :style="panelStyle"
        role="listbox"
      >
        <div v-if="loading" :class="b('loading')">
          <span :class="b('spinner')" aria-hidden="true" />
          {{ locale.searching }}
        </div>

        <div v-else-if="!items.length" :class="b('empty')">{{ emptyText }}</div>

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
            @click="choose(item)"
            @mouseenter="highlight = index"
          >
            <span :class="b('option-value')">
              <slot name="option" :item="item">{{ item.label ?? item.value }}</slot>
            </span>
            <span v-if="item.description" :class="b('option-desc')">{{ item.description }}</span>
          </div>
        </template>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-autocomplete {
  --cgx-autocomplete-border: var(--cgx-color-border);

  display: inline-flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  min-height: var(--cgx-control-height-md);
  padding: 0 10px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-autocomplete-border);
  border-radius: var(--cgx-radius-md);
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-autocomplete:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-autocomplete.cgx-is-open {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-autocomplete.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.66;
}

.cgx-autocomplete--status-error {
  --cgx-autocomplete-border: var(--cgx-color-danger);
}

.cgx-autocomplete__icon {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-autocomplete__input {
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text);
  background: transparent;
  border: 0;
  outline: none;
}

.cgx-autocomplete__input::placeholder {
  color: var(--cgx-color-text-3);
}

.cgx-autocomplete__clear {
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

.cgx-autocomplete__clear:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}

.cgx-autocomplete--sm {
  min-height: var(--cgx-control-height-sm);
  padding: 0 8px;
}
.cgx-autocomplete--lg {
  min-height: var(--cgx-control-height-lg);
  padding: 0 12px;
}

.cgx-autocomplete__panel {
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

.cgx-autocomplete__option {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 34px;
  padding: 0 10px;
  color: var(--cgx-color-text);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-autocomplete__option.cgx-is-highlight {
  background: var(--cgx-color-surface-hover);
}

.cgx-autocomplete__option.cgx-is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cgx-autocomplete__option-value {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-autocomplete__option-desc {
  flex: none;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.cgx-autocomplete__empty,
.cgx-autocomplete__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 18px 12px;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
}

.cgx-autocomplete__spinner {
  width: 12px;
  height: 12px;
  border: 1.6px solid var(--cgx-color-border-strong);
  border-top-color: var(--cgx-color-primary);
  border-radius: 50%;
  animation: cgx-autocomplete-spin 0.7s linear infinite;
}

@keyframes cgx-autocomplete-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

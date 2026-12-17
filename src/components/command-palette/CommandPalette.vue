<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useScrollLock, useEscapeKey } from '../../composables/use-overlay'
import { useVirtualList } from '../../composables/use-virtual-list'
import CgxIcon from '../icon/Icon.vue'
import type { CommandItem } from './types'

defineOptions({ name: 'CgxCommandPalette' })

const props = withDefaults(
  defineProps<{
    /** 是否打开（v-model） */
    modelValue?: boolean
    items: CommandItem[]
    placeholder?: string
    /** 无匹配时的文字 */
    emptyText?: string
    /** 最多显示几条 */
    limit?: number
    /** 列表高度 */
    listHeight?: number
    itemHeight?: number
    /** 超过多少条开启虚拟滚动 */
    virtualThreshold?: number
    /** 打开时自动聚焦输入框 */
    autofocus?: boolean
  }>(),
  {
    modelValue: false,
    placeholder: undefined,
    emptyText: undefined,
    limit: 200,
    listHeight: 320,
    itemHeight: 46,
    virtualThreshold: 30,
    autofocus: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'select', item: CommandItem): void
  (e: 'search', keyword: string): void
}>()

const { b, e, is, join } = useNamespace('command-palette')
const { locale, t } = useLocale()
/** 占位符 / 空态文案没传时用文案包里的 */
const placeholder = computed(() => props.placeholder ?? locale.value.commandPlaceholder)
const emptyText = computed(() => props.emptyText ?? locale.value.commandEmpty)

const keyword = ref('')
const highlight = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)
const listRef = ref<HTMLElement | null>(null)

const open = computed(() => !!props.modelValue)

useScrollLock(open)
useEscapeKey(() => close(), open)

/** 极简模糊匹配：子序列 + 连续命中加分，比 includes 更宽容 */
function fuzzyScore(text: string, query: string): number {
  const t = text.toLowerCase()
  const q = query.toLowerCase()
  if (!q) return 1
  if (t.includes(q)) return 100 - t.indexOf(q)

  let ti = 0
  let score = 0
  let streak = 0
  for (const ch of q) {
    const found = t.indexOf(ch, ti)
    if (found < 0) return 0
    streak = found === ti ? streak + 1 : 0
    score += 1 + streak * 2
    ti = found + 1
  }
  return score
}

const results = computed<CommandItem[]>(() => {
  const kw = keyword.value.trim()
  if (!kw) return props.items.slice(0, props.limit)

  const scored = props.items
    .map((item) => {
      const haystack = [item.label, item.description ?? '', ...(item.keywords ?? [])].join(' ')
      const score = Math.max(fuzzyScore(item.label, kw), fuzzyScore(haystack, kw) * 0.8)
      return { item, score }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)

  return scored.slice(0, props.limit).map((r) => r.item)
})

/** 按 group 分组（保持原始顺序） */
const groups = computed(() => {
  const map = new Map<string, CommandItem[]>()
  for (const item of results.value) {
    const key = item.group ?? ''
    const arr = map.get(key)
    if (arr) arr.push(item)
    else map.set(key, [item])
  }
  return [...map.entries()].map(([name, list]) => ({ name, list }))
})

/** 扁平索引（用于键盘导航 + 虚拟滚动） */
const flat = computed(() => {
  const out: Array<{ item: CommandItem; group: string; first: boolean }> = []
  for (const g of groups.value) {
    g.list.forEach((item, i) => out.push({ item, group: g.name, first: i === 0 }))
  }
  return out
})

const useVirtual = computed(() => flat.value.length > props.virtualThreshold)

const virtual = useVirtualList(flat, { itemHeight: props.itemHeight, overscan: 8 })

watch(
  listRef,
  (el) => {
    if (el) virtual.containerRef.value = el
  },
  { flush: 'post' },
)

const rows = computed(() => {
  if (useVirtual.value) {
    return virtual.visibleItems.value.map((v) => ({ ...v.item, top: v.top, index: v.index }))
  }
  return flat.value.map((f, i) => ({ ...f, top: i * props.itemHeight, index: i }))
})

const listStyle = computed(() => ({
  height: `${Math.min(props.listHeight, Math.max(flat.value.length * props.itemHeight, 60))}px`,
}))

const spacerStyle = computed(() => ({ height: `${flat.value.length * props.itemHeight}px` }))

watch(keyword, (v) => {
  highlight.value = 0
  emit('search', v)
})

watch(open, async (on) => {
  if (on) {
    keyword.value = ''
    highlight.value = 0
    await nextTick()
    if (props.autofocus) inputRef.value?.focus()
  }
})

const move = (delta: number) => {
  const total = flat.value.length
  if (!total) return
  let next = highlight.value
  for (let i = 0; i < total; i++) {
    next = (next + delta + total) % total
    if (!flat.value[next]?.item.disabled) break
  }
  highlight.value = next
  if (useVirtual.value) virtual.scrollToIndex(next, 'auto')
  else {
    const el = listRef.value
    if (el) {
      const top = next * props.itemHeight
      if (top < el.scrollTop) el.scrollTop = top
      else if (top + props.itemHeight > el.scrollTop + el.clientHeight)
        el.scrollTop = top + props.itemHeight - el.clientHeight
    }
  }
}

const choose = (item: CommandItem) => {
  if (item.disabled) return
  emit('select', item)
  close()
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    move(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    move(-1)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const target = flat.value[highlight.value]
    if (target) choose(target.item)
  } else if (event.key === 'Escape') {
    event.preventDefault()
    close()
  }
}

const close = () => emit('update:modelValue', false)

const classes = computed(() => join(b(), is('virtual', useVirtual.value)))
</script>

<template>
  <Teleport to="body">
    <transition name="cgx-fade">
      <div v-if="open" :class="b('mask')" @click.self="close" />
    </transition>

    <transition name="cgx-rise">
      <div v-if="open" :class="classes" role="dialog" aria-modal="true" :aria-label="locale.commandLabel">
        <div :class="e('dialog')">
          <div :class="e('search')">
            <CgxIcon name="search" :size="16" :class="e('search-icon')" />
            <input
              ref="inputRef"
              :class="e('input')"
              :value="keyword"
              :placeholder="placeholder"
              autocomplete="off"
              spellcheck="false"
              :aria-label="locale.commandSearch"
              @input="keyword = ($event.target as HTMLInputElement).value"
              @keydown="onKeydown"
            />
            <kbd :class="e('esc')">Esc</kbd>
          </div>

          <div ref="listRef" :class="join(e('list'), 'cgx-scroll')" :style="listStyle">
            <div v-if="!flat.length" :class="e('empty')">{{ emptyText }}</div>

            <div v-else :class="e('spacer')" :style="useVirtual ? spacerStyle : {}">
              <template v-for="row in rows" :key="row.item.id">
                <div
                  v-if="row.first && row.group"
                  :class="e('group')"
                  :style="useVirtual ? { transform: `translateY(${row.top}px)` } : {}"
                >
                  {{ row.group }}
                </div>
                <div
                  :class="
                    join(
                      e('item'),
                      is('highlight', row.index === highlight),
                      is('disabled', row.item.disabled),
                      is('virtual', useVirtual),
                    )
                  "
                  :style="useVirtual ? { transform: `translateY(${row.top}px)` } : {}"
                  role="option"
                  :aria-selected="row.index === highlight"
                  @click="choose(row.item)"
                  @mouseenter="highlight = row.index"
                >
                  <CgxIcon
                    v-if="row.item.icon"
                    :name="row.item.icon"
                    :size="15"
                    :class="e('item-icon')"
                  />
                  <span :class="e('item-body')">
                    <span :class="e('item-label')">{{ row.item.label }}</span>
                    <span v-if="row.item.description" :class="e('item-desc')">
                      {{ row.item.description }}
                    </span>
                  </span>
                  <kbd v-if="row.item.shortcut" :class="e('shortcut')">{{ row.item.shortcut }}</kbd>
                </div>
              </template>
            </div>
          </div>

          <footer :class="e('footer')">
            <span :class="e('hint')"><kbd>↑</kbd><kbd>↓</kbd> {{ locale.commandSelect }}</span>
            <span :class="e('hint')"><kbd>↵</kbd> {{ locale.commandRun }}</span>
            <span :class="e('count')">{{ t(locale.commandCount, { count: flat.length }) }}</span>
          </footer>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-command-palette__mask {
  position: fixed;
  inset: 0;
  z-index: var(--cgx-z-message);
  background: var(--cgx-color-mask);
  backdrop-filter: blur(4px) saturate(0.9);
}

.cgx-command-palette {
  position: fixed;
  inset: 0;
  z-index: calc(var(--cgx-z-message) + 1);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 12vh var(--cgx-space-4) var(--cgx-space-4);
  pointer-events: none;
}

.cgx-command-palette__dialog {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 560px;
  max-height: 70vh;
  font-family: var(--cgx-font-body);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  box-shadow: var(--cgx-shadow-lg);
  overflow: hidden;
  pointer-events: auto;
}

.cgx-command-palette__search {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
  padding: 14px 16px;
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-command-palette__search-icon {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-command-palette__input {
  flex: 1;
  min-width: 0;
  padding: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-lg);
  letter-spacing: 0.02em;
  color: var(--cgx-color-text);
  background: transparent;
  border: 0;
  outline: none;
}

.cgx-command-palette__input::placeholder {
  color: var(--cgx-color-text-3);
}

.cgx-command-palette__esc,
.cgx-command-palette__shortcut,
.cgx-command-palette__hint kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 19px;
  padding: 0 5px;
  font-family: var(--cgx-font-mono);
  font-size: 10px;
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: 4px;
}

.cgx-command-palette__list {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 6px;
  overscroll-behavior: contain;
}

.cgx-command-palette__spacer {
  position: relative;
  width: 100%;
}

.cgx-command-palette__group {
  position: absolute;
  left: 6px;
  right: 6px;
  padding: 8px 10px 3px;
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface);
  pointer-events: none;
  z-index: 1;
}

.cgx-command-palette:not(.cgx-is-virtual) .cgx-command-palette__group {
  position: static;
}

.cgx-command-palette__item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 46px;
  padding: 0 10px;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-command-palette__item.cgx-is-virtual {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  will-change: transform;
}

.cgx-command-palette__item.cgx-is-highlight {
  background: var(--cgx-color-primary-soft);
}

.cgx-command-palette__item.cgx-is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cgx-command-palette__item-icon {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-command-palette__item.cgx-is-highlight .cgx-command-palette__item-icon {
  color: var(--cgx-color-primary);
}

.cgx-command-palette__item-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.cgx-command-palette__item-label {
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-command-palette__item-desc {
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-command-palette__empty {
  padding: 32px 16px;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
  text-align: center;
}

.cgx-command-palette__footer {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: none;
  padding: 8px 14px;
  font-size: 10px;
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface-2);
  border-top: 1px solid var(--cgx-color-border);
}

.cgx-command-palette__hint {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.cgx-command-palette__count {
  margin-left: auto;
  font-family: var(--cgx-font-mono);
  font-variant-numeric: tabular-nums;
}
</style>

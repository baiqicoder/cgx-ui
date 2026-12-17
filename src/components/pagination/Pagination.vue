<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useMergedDisabled, useMergedSize } from '../config-provider/context'
import { useLocale } from '../../composables/use-locale'
import CgxIcon from '../icon/Icon.vue'
import CgxSelect from '../select/Select.vue'
import type { SelectOption, SelectValue } from '../select/types'

defineOptions({ name: 'CgxPagination' })

const props = withDefaults(
  defineProps<{
    /** 数据总数 */
    total: number
    /** 当前页（v-model） */
    modelValue?: number
    /** 每页条数（v-model:pageSize） */
    pageSize?: number
    pageSizeOptions?: number[]
    /** 中间最多显示几个页码按钮 */
    pagerCount?: number
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    /** 极简模式：只有上一页/下一页 + 页码文字 */
    simple?: boolean
    showTotal?: boolean
    showSizeChanger?: boolean
    showJumper?: boolean
    /** 上一页/下一页文字 */
    prevText?: string
    nextText?: string
  }>(),
  {
    modelValue: 1,
    pageSize: 10,
    pageSizeOptions: () => [10, 20, 50, 100],
    pagerCount: 7,
    showTotal: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', page: number): void
  (e: 'update:pageSize', size: number): void
  (e: 'change', page: number, pageSize: number): void
}>()

const { b, e, m, is, join } = useNamespace('pagination')
const { locale, t } = useLocale()
/** 总数文案按 {total} 拆成前后两段，中间塞加粗的数字 */
const totalParts = computed(() => locale.value.paginationTotal.split('{total}'))

const pageCount = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

const current = computed(() => {
  const p = Number(props.modelValue) || 1
  return Math.min(Math.max(1, p), pageCount.value)
})

const go = (page: number) => {
  if (disabled.value) return
  const next = Math.min(Math.max(1, page), pageCount.value)
  if (next === current.value) return
  emit('update:modelValue', next)
  emit('change', next, props.pageSize)
}

const jumpValue = ref('')
const onJump = () => {
  const n = parseInt(jumpValue.value, 10)
  if (!Number.isNaN(n)) go(n)
  jumpValue.value = ''
}

/** 每页条数下拉的选项（交给 CgxSelect 渲染，不用浏览器原生 select） */
const sizeOptions = computed<SelectOption[]>(() =>
  props.pageSizeOptions.map((opt) => ({
    label: t(locale.value.paginationPageSize, { size: opt }),
    value: opt,
  })),
)

const onPageSizeSelect = (value: SelectValue | SelectValue[] | null) => {
  const next = Number(value)
  if (Number.isNaN(next) || next === props.pageSize) return
  emit('update:pageSize', next)
  emit('update:modelValue', 1)
  emit('change', 1, next)
}

watch(
  () => props.pageSize,
  () => {
    if (current.value > pageCount.value) go(pageCount.value)
  },
)

/** 页码序列：首尾固定，中间用省略号 */
type PagerItem = { type: 'page'; page: number } | { type: 'jump'; key: string }

const pagers = computed<PagerItem[]>(() => {
  const total = pageCount.value
  const count = Math.max(5, props.pagerCount)
  const cur = current.value

  if (total <= count) {
    return Array.from({ length: total }, (_, i) => ({ type: 'page', page: i + 1 }) as PagerItem)
  }

  const side = Math.floor((count - 3) / 2)
  const items: PagerItem[] = [{ type: 'page', page: 1 }]

  let start = Math.max(2, cur - side)
  let end = Math.min(total - 1, cur + side)

  if (cur - side <= 2) {
    start = 2
    end = count - 2
  }
  if (cur + side >= total - 1) {
    start = total - (count - 3)
    end = total - 1
  }

  if (start > 2) items.push({ type: 'jump', key: 'left' })
  for (let p = start; p <= end; p++) items.push({ type: 'page', page: p })
  if (end < total - 1) items.push({ type: 'jump', key: 'right' })
  items.push({ type: 'page', page: total })

  return items
})

/** 全局 size / disabled：由 ConfigProvider 提供，组件自己传了优先 */
const size = useMergedSize(() => props.size)
const disabled = useMergedDisabled(() => props.disabled)

const classes = computed(() =>
  join(b(), m(size.value), is('disabled', disabled.value), is('simple', props.simple)),
)
</script>

<template>
  <nav :class="classes" role="navigation" :aria-label="locale.paginationLabel">
    <span v-if="showTotal && !simple" :class="e('total')">
      {{ totalParts[0] }}<b>{{ total }}</b>{{ totalParts[1] }}
    </span>

    <button
      type="button"
      :class="e('btn')"
      :disabled="disabled || current <= 1"
      :aria-label="locale.paginationPrev"
      @click="go(current - 1)"
    >
      <CgxIcon name="chevron-left" :size="14" :stroke-width="2" />
      <span v-if="prevText" :class="e('btn-text')">{{ prevText }}</span>
    </button>

    <template v-if="simple">
      <span :class="e('simple-text')">
        <input
          :class="e('jump-input')"
          :value="current"
          inputmode="numeric"
          :aria-label="locale.paginationCurrent"
          @change="
            (ev) => {
              const n = parseInt((ev.target as HTMLInputElement).value, 10)
              if (!Number.isNaN(n)) go(n)
              ;(ev.target as HTMLInputElement).value = String(current)
            }
          "
        />
        / {{ pageCount }}
      </span>
    </template>

    <template v-else>
      <template v-for="item in pagers" :key="item.type === 'page' ? item.page : item.key">
        <span v-if="item.type === 'jump'" :class="e('jump')" aria-hidden="true">···</span>
        <button
          v-else
          type="button"
          :class="join(e('page'), { 'cgx-is-active': item.page === current })"
          :aria-current="item.page === current ? 'page' : undefined"
          :disabled="disabled"
          @click="go(item.page)"
        >
          {{ item.page }}
        </button>
      </template>
    </template>

    <button
      type="button"
      :class="e('btn')"
      :disabled="disabled || current >= pageCount"
      :aria-label="locale.paginationNext"
      @click="go(current + 1)"
    >
      <span v-if="nextText" :class="e('btn-text')">{{ nextText }}</span>
      <CgxIcon name="chevron-right" :size="14" :stroke-width="2" />
    </button>

    <CgxSelect
      v-if="showSizeChanger"
      :class="e('size-select')"
      :model-value="pageSize"
      :options="sizeOptions"
      :size="size"
      :disabled="disabled"
      :dropdown-min-width="96"
      :aria-label="locale.paginationPageSizeLabel"
      @update:model-value="onPageSizeSelect"
    />

    <span v-if="showJumper" :class="e('jumper')">
      {{ locale.paginationJumpPrefix }}
      <input
        :class="e('jump-input')"
        :value="jumpValue"
        inputmode="numeric"
        :aria-label="locale.paginationJumpLabel"
        @input="jumpValue = ($event.target as HTMLInputElement).value"
        @keydown.enter="onJump"
        @blur="onJump"
      />
      {{ locale.paginationJumpSuffix }}
    </span>
  </nav>
</template>

<style>
.cgx-pagination {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-2);
  user-select: none;
}

.cgx-pagination__total {
  margin-right: var(--cgx-space-2);
  color: var(--cgx-color-text-3);
}

.cgx-pagination__total b {
  color: var(--cgx-color-text);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.cgx-pagination__btn,
.cgx-pagination__page {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 32px;
  height: 32px;
  padding: 0 8px;
  margin: 0;
  font-family: inherit;
  font-size: inherit;
  font-variant-numeric: tabular-nums;
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-pagination__btn:hover:not(:disabled),
.cgx-pagination__page:hover:not(:disabled) {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary-border);
  background: var(--cgx-color-primary-soft);
}

.cgx-pagination__page.cgx-is-active {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary);
  font-weight: 600;
}

.cgx-pagination__btn:disabled,
.cgx-pagination__page:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cgx-pagination__btn:focus-visible,
.cgx-pagination__page:focus-visible {
  outline: none;
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-pagination__jump {
  padding: 0 2px;
  color: var(--cgx-color-text-3);
  letter-spacing: 1px;
}

.cgx-pagination__simple-text {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 4px;
  font-variant-numeric: tabular-nums;
}

.cgx-pagination__jump-input {
  width: 48px;
  height: 32px;
  padding: 0 6px;
  font-family: var(--cgx-font-mono);
  font-size: inherit;
  color: var(--cgx-color-text);
  text-align: center;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  outline: none;
}

.cgx-pagination__jump-input:focus {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

/* 每页条数：用 CgxSelect 渲染，这里只约束宽度 */
.cgx-pagination__size-select {
  width: 104px;
  flex: none;
}

.cgx-pagination__jumper {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: var(--cgx-space-2);
  color: var(--cgx-color-text-3);
}

.cgx-pagination--sm .cgx-pagination__btn,
.cgx-pagination--sm .cgx-pagination__page,
.cgx-pagination--sm .cgx-pagination__jump-input {
  min-width: 26px;
  height: 26px;
  font-size: var(--cgx-font-size-xs);
}

.cgx-pagination--lg .cgx-pagination__btn,
.cgx-pagination--lg .cgx-pagination__page,
.cgx-pagination--lg .cgx-pagination__jump-input {
  min-width: 38px;
  height: 38px;
  font-size: var(--cgx-font-size-md);
}

.cgx-pagination.cgx-is-disabled {
  opacity: 0.7;
}
</style>

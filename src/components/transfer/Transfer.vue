<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useVirtualList } from '../../composables/use-virtual-list'
import { addUnit } from '../../utils'
import CgxIcon from '../icon/Icon.vue'
import CgxCheckbox from '../checkbox/Checkbox.vue'
import type { TransferItem, TransferKey } from './types'

defineOptions({ name: 'CgxTransfer' })

const props = withDefaults(
  defineProps<{
    data: TransferItem[]
    /** 右侧（已选）的 key 列表（v-model） */
    modelValue?: TransferKey[]
    titles?: [string, string]
    filterable?: boolean
    /** 列表高度 */
    height?: number
    itemHeight?: number
    /** 超过多少条开启虚拟滚动 */
    virtualThreshold?: number
    disabled?: boolean
    /** 左侧不可选（只能从右侧移回） */
    emptyText?: [string, string]
    /** 是否显示底部按钮 */
    showButtons?: boolean
  }>(),
  {
    modelValue: () => [],
    titles: undefined,
    filterable: false,
    height: 300,
    itemHeight: 36,
    virtualThreshold: 40,
    emptyText: undefined,
    showButtons: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', keys: TransferKey[]): void
  (e: 'change', keys: TransferKey[], direction: 'left' | 'right'): void
}>()

const { b, e, is, join } = useNamespace('transfer')
const { locale } = useLocale()
/** 标题 / 空态文案没传时用文案包里的 */
const titles = computed<[string, string]>(
  () => props.titles ?? [locale.value.transferTitleSource, locale.value.transferTitleTarget],
)
const emptyText = computed<[string, string]>(
  () =>
    props.emptyText ?? [locale.value.transferEmptySource, locale.value.transferEmptyTarget],
)

const targetKeys = computed<TransferKey[]>(() => props.modelValue ?? [])
const targetSet = computed(() => new Set(targetKeys.value))

const keywordLeft = ref('')
const keywordRight = ref('')

/** 左右两份数据 */
const sourceList = computed(() =>
  props.data.filter((it) => !targetSet.value.has(it.key)),
)
const targetList = computed(() =>
  // 按 modelValue 的顺序排，保证用户拖入顺序稳定
  targetKeys.value
    .map((k) => props.data.find((it) => it.key === k))
    .filter((it): it is TransferItem => !!it),
)

const filterOf = (list: TransferItem[], kw: string) => {
  const q = kw.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (it) => it.label.toLowerCase().includes(q) || (it.description ?? '').toLowerCase().includes(q),
  )
}

const leftFiltered = computed(() => filterOf(sourceList.value, keywordLeft.value))
const rightFiltered = computed(() => filterOf(targetList.value, keywordRight.value))

/** 左右各自的勾选（不参与 v-model，属于临时状态） */
const checkedLeft = ref<TransferKey[]>([])
const checkedRight = ref<TransferKey[]>([])

watch(leftFiltered, (list) => {
  const keys = new Set(list.map((it) => it.key))
  checkedLeft.value = checkedLeft.value.filter((k) => keys.has(k))
})
watch(rightFiltered, (list) => {
  const keys = new Set(list.map((it) => it.key))
  checkedRight.value = checkedRight.value.filter((k) => keys.has(k))
})

/** ---- 虚拟滚动（两个列表各一份） ---- */
const leftViewRef = ref<HTMLElement | null>(null)
const rightViewRef = ref<HTMLElement | null>(null)

const leftVirtual = useVirtualList(leftFiltered, { itemHeight: props.itemHeight, overscan: 6 })
const rightVirtual = useVirtualList(rightFiltered, { itemHeight: props.itemHeight, overscan: 6 })

watch(
  leftViewRef,
  (el) => {
    if (el) leftVirtual.containerRef.value = el
  },
  { flush: 'post' },
)
watch(
  rightViewRef,
  (el) => {
    if (el) rightVirtual.containerRef.value = el
  },
  { flush: 'post' },
)

const useVirtualLeft = computed(() => leftFiltered.value.length > props.virtualThreshold)
const useVirtualRight = computed(() => rightFiltered.value.length > props.virtualThreshold)

const leftRows = computed(() =>
  useVirtualLeft.value
    ? leftVirtual.visibleItems.value.map((v) => ({ item: v.item, top: v.top }))
    : leftFiltered.value.map((it, i) => ({ item: it, top: i * props.itemHeight })),
)
const rightRows = computed(() =>
  useVirtualRight.value
    ? rightVirtual.visibleItems.value.map((v) => ({ item: v.item, top: v.top }))
    : rightFiltered.value.map((it, i) => ({ item: it, top: i * props.itemHeight })),
)

const listStyle = computed(() => ({ height: addUnit(props.height) }))
const spacerStyle = (len: number) => ({ height: `${len * props.itemHeight}px` })
const rowStyle = (top: number) => ({ transform: `translateY(${top}px)` })

/** ---- 勾选 / 全选 ---- */
const selectableOf = (list: TransferItem[]) => list.filter((it) => !it.disabled)

const allLeftChecked = computed(() => {
  const list = selectableOf(leftFiltered.value)
  return list.length > 0 && list.every((it) => checkedLeft.value.includes(it.key))
})
const allRightChecked = computed(() => {
  const list = selectableOf(rightFiltered.value)
  return list.length > 0 && list.every((it) => checkedRight.value.includes(it.key))
})
const someLeftChecked = computed(
  () => !allLeftChecked.value && selectableOf(leftFiltered.value).some((it) => checkedLeft.value.includes(it.key)),
)
const someRightChecked = computed(
  () => !allRightChecked.value && selectableOf(rightFiltered.value).some((it) => checkedRight.value.includes(it.key)),
)

const toggleAllLeft = (checked: boolean | string | number) => {
  const keys = selectableOf(leftFiltered.value).map((it) => it.key)
  checkedLeft.value = checked ? keys : []
}
const toggleAllRight = (checked: boolean | string | number) => {
  const keys = selectableOf(rightFiltered.value).map((it) => it.key)
  checkedRight.value = checked ? keys : []
}

const toggleOne = (side: 'left' | 'right', key: TransferKey, checked: boolean) => {
  const target = side === 'left' ? checkedLeft : checkedRight
  const idx = target.value.indexOf(key)
  if (checked && idx === -1) target.value = [...target.value, key]
  else if (!checked && idx > -1) target.value = target.value.filter((k) => k !== key)
}

/** ---- 移动 ---- */
const moveRight = () => {
  if (props.disabled || !checkedLeft.value.length) return
  const next = [...targetKeys.value, ...checkedLeft.value]
  checkedLeft.value = []
  emit('update:modelValue', next)
  emit('change', next, 'right')
}

const moveLeft = () => {
  if (props.disabled || !checkedRight.value.length) return
  const removing = new Set(checkedRight.value)
  const next = targetKeys.value.filter((k) => !removing.has(k))
  checkedRight.value = []
  emit('update:modelValue', next)
  emit('change', next, 'left')
}

const classes = computed(() => join(b(), is('disabled', props.disabled)))

defineExpose({ moveLeft, moveRight })
</script>

<template>
  <div :class="classes">
    <!-- 左侧 -->
    <section :class="e('panel')">
      <header :class="e('header')">
        <CgxCheckbox
          :model-value="allLeftChecked"
          :indeterminate="someLeftChecked"
          :disabled="disabled || !leftFiltered.length"
          @update:model-value="toggleAllLeft"
        />
        <span :class="e('title')">{{ titles[0] }}</span>
        <span :class="e('count')">{{ checkedLeft.length }}/{{ leftFiltered.length }}</span>
      </header>

      <div v-if="filterable" :class="e('search')">
        <CgxIcon name="search" :size="13" :class="e('search-icon')" />
        <input
          :class="e('search-input')"
          :value="keywordLeft"
          :placeholder="locale.transferSearch"
          :aria-label="locale.search"
          @input="keywordLeft = ($event.target as HTMLInputElement).value"
        />
      </div>

      <div
        ref="leftViewRef"
        :class="join(e('list'), 'cgx-scroll')"
        :style="listStyle"
        @scroll="leftVirtual.onScroll"
      >
        <div
          :class="e('spacer')"
          :style="useVirtualLeft ? spacerStyle(leftFiltered.length) : {}"
        >
          <div
            v-for="row in leftRows"
            :key="String(row.item.key)"
            :class="join(e('item'), is('virtual', useVirtualLeft), is('disabled', row.item.disabled))"
            :style="useVirtualLeft ? rowStyle(row.top) : {}"
            @click="!row.item.disabled && toggleOne('left', row.item.key, !checkedLeft.includes(row.item.key))"
          >
            <CgxCheckbox
              :model-value="checkedLeft.includes(row.item.key)"
              :disabled="disabled || row.item.disabled"
              @click.stop
              @update:model-value="(v) => toggleOne('left', row.item.key, !!v)"
            />
            <span :class="e('item-label')">{{ row.item.label }}</span>
            <span v-if="row.item.description" :class="e('item-desc')">{{ row.item.description }}</span>
          </div>
        </div>

        <p v-if="!leftFiltered.length" :class="e('empty')">{{ emptyText[0] }}</p>
      </div>
    </section>

    <!-- 中间按钮 -->
    <div v-if="showButtons" :class="e('actions')">
      <button
        type="button"
        :class="e('action')"
        :disabled="disabled || !checkedLeft.length"
        :aria-label="locale.transferToRight"
        @click="moveRight"
      >
        <CgxIcon name="chevron-right" :size="15" :stroke-width="2" />
      </button>
      <button
        type="button"
        :class="e('action')"
        :disabled="disabled || !checkedRight.length"
        :aria-label="locale.transferToLeft"
        @click="moveLeft"
      >
        <CgxIcon name="chevron-left" :size="15" :stroke-width="2" />
      </button>
    </div>

    <!-- 右侧 -->
    <section :class="e('panel')">
      <header :class="e('header')">
        <CgxCheckbox
          :model-value="allRightChecked"
          :indeterminate="someRightChecked"
          :disabled="disabled || !rightFiltered.length"
          @update:model-value="toggleAllRight"
        />
        <span :class="e('title')">{{ titles[1] }}</span>
        <span :class="e('count')">{{ checkedRight.length }}/{{ rightFiltered.length }}</span>
      </header>

      <div v-if="filterable" :class="e('search')">
        <CgxIcon name="search" :size="13" :class="e('search-icon')" />
        <input
          :class="e('search-input')"
          :value="keywordRight"
          :placeholder="locale.transferSearch"
          :aria-label="locale.search"
          @input="keywordRight = ($event.target as HTMLInputElement).value"
        />
      </div>

      <div
        ref="rightViewRef"
        :class="join(e('list'), 'cgx-scroll')"
        :style="listStyle"
        @scroll="rightVirtual.onScroll"
      >
        <div
          :class="e('spacer')"
          :style="useVirtualRight ? spacerStyle(rightFiltered.length) : {}"
        >
          <div
            v-for="row in rightRows"
            :key="String(row.item.key)"
            :class="join(e('item'), is('virtual', useVirtualRight), is('disabled', row.item.disabled))"
            :style="useVirtualRight ? rowStyle(row.top) : {}"
            @click="!row.item.disabled && toggleOne('right', row.item.key, !checkedRight.includes(row.item.key))"
          >
            <CgxCheckbox
              :model-value="checkedRight.includes(row.item.key)"
              :disabled="disabled || row.item.disabled"
              @click.stop
              @update:model-value="(v) => toggleOne('right', row.item.key, !!v)"
            />
            <span :class="e('item-label')">{{ row.item.label }}</span>
            <span v-if="row.item.description" :class="e('item-desc')">{{ row.item.description }}</span>
          </div>
        </div>

        <p v-if="!rightFiltered.length" :class="e('empty')">{{ emptyText[1] }}</p>
      </div>
    </section>
  </div>
</template>

<style>
.cgx-transfer {
  display: flex;
  align-items: stretch;
  gap: var(--cgx-space-3);
  width: 100%;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
}

.cgx-transfer__panel {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  overflow: hidden;
}

.cgx-transfer__header {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
  padding: 8px 10px;
  background: var(--cgx-color-surface-2);
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-transfer__title {
  flex: 1;
  min-width: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-sm);
  letter-spacing: 0.04em;
  color: var(--cgx-color-text);
}

.cgx-transfer__count {
  flex: none;
  font-family: var(--cgx-font-mono);
  font-size: 10px;
  color: var(--cgx-color-text-3);
  font-variant-numeric: tabular-nums;
}

.cgx-transfer__search {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
  padding: 6px 10px;
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-transfer__search-icon {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-transfer__search-input {
  flex: 1;
  min-width: 0;
  padding: 2px 0;
  font-family: inherit;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text);
  background: transparent;
  border: 0;
  outline: none;
}

.cgx-transfer__list {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.cgx-transfer__spacer {
  position: relative;
  width: 100%;
}

.cgx-transfer__item {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 10px;
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-transfer__item.cgx-is-virtual {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  will-change: transform;
}

.cgx-transfer__item:hover {
  background: var(--cgx-color-surface-hover);
}

.cgx-transfer__item.cgx-is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cgx-transfer__item-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--cgx-color-text);
}

.cgx-transfer__item-desc {
  flex: none;
  font-size: 10px;
  color: var(--cgx-color-text-3);
}

.cgx-transfer__empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  pointer-events: none;
}

.cgx-transfer__actions {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  flex: none;
}

.cgx-transfer__action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-transfer__action:hover:not(:disabled) {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  border-color: var(--cgx-color-primary-border);
}

.cgx-transfer__action:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

@media (max-width: 560px) {
  .cgx-transfer {
    flex-direction: column;
  }

  .cgx-transfer__actions {
    flex-direction: row;
  }
}
</style>

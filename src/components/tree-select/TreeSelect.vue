<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useFloating } from '../../composables/use-floating'
import { useClickOutside } from '../../composables/use-click-outside'
import { useEscapeKey } from '../../composables/use-overlay'
import CgxIcon from '../icon/Icon.vue'
import CgxTree from '../tree/Tree.vue'
import type { TreeNode } from '../tree/types'

defineOptions({ name: 'CgxTreeSelect', inheritAttrs: false })

type Key = string | number

const props = withDefaults(
  defineProps<{
    modelValue?: Key | Key[] | null
    /** 树数据，复用 CgxTree 的 TreeNode */
    data: TreeNode[]
    multiple?: boolean
    checkable?: boolean
    clearable?: boolean
    disabled?: boolean
    placeholder?: string
    size?: 'sm' | 'md' | 'lg'
    /** 多选时最多显示几个标签 */
    maxTagCount?: number
    /** 下拉面板高度 */
    dropdownHeight?: number
    /** 面板里开启虚拟滚动 */
    virtualThreshold?: number
    emptyText?: string
    /** 懒加载：没有 children 且未标记 isLeaf 的节点也可展开 */
    lazy?: boolean
    /** 异步加载子节点（配合 lazy）：在回调里给节点补 children 即可 */
    loadData?: (node: TreeNode) => Promise<unknown> | unknown
    status?: 'default' | 'error'
    name?: string
    /** 选中后是否收起面板（多选时默认不收） */
    closeOnSelect?: boolean
  }>(),
  {
    size: 'md',
    maxTagCount: 3,
    dropdownHeight: 300,
    virtualThreshold: 80,
    emptyText: undefined,
    lazy: false,
    status: 'default',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: Key | Key[] | null): void
  (e: 'change', value: Key | Key[] | null, node: TreeNode | null): void
  (e: 'clear'): void
  (e: 'visible-change', visible: boolean): void
  (e: 'load-error', node: TreeNode, error: unknown): void
}>()

const { b, e, m, is, join } = useNamespace('tree-select')
const { locale } = useLocale()
/** 占位符 / 空态文案没传时用文案包里的 */
const placeholder = computed(() => props.placeholder ?? locale.value.selectPlaceholder)
const emptyText = computed(() => props.emptyText ?? locale.value.selectEmpty)

const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const open = ref(false)

/** 拍平一份 key -> label 的映射，用来显示已选文字 */
const labelMap = computed(() => {
  const map = new Map<Key, string>()
  const walk = (nodes: TreeNode[]) => {
    for (const n of nodes) {
      map.set(n.key, n.label)
      if (n.children?.length) walk(n.children)
    }
  }
  walk(props.data)
  return map
})

const selectedKeys = computed<Key[]>(() => {
  const v = props.modelValue
  if (v === null || v === undefined) return []
  return Array.isArray(v) ? v : [v]
})

const hasValue = computed(() => selectedKeys.value.length > 0)

const displayTags = computed(() => {
  const keys = props.multiple
    ? selectedKeys.value.slice(0, props.maxTagCount)
    : selectedKeys.value.slice(0, 1)
  return keys.map((k) => ({ key: k, label: labelMap.value.get(k) ?? String(k) }))
})

const restCount = computed(() =>
  props.multiple ? Math.max(0, selectedKeys.value.length - displayTags.value.length) : 0,
)

const floating = useFloating({
  reference: triggerRef,
  floating: panelRef,
  placement: 'bottom-start',
  visible: () => open.value,
  matchWidth: true,
  offset: 6,
})

const panelStyle = computed(() => ({
  ...floating.floatingStyle.value,
  maxHeight: `${props.dropdownHeight}px`,
}))

const setOpen = (next: boolean) => {
  if (props.disabled || open.value === next) return
  open.value = next
  emit('visible-change', next)
  if (next) nextTick(() => floating.update())
}

const toggle = () => setOpen(!open.value)

useClickOutside([triggerRef, panelRef], () => setOpen(false), () => open.value)
useEscapeKey(() => setOpen(false), () => open.value)

/** 单选：点节点即提交 */
const onNodeClick = (node: TreeNode) => {
  if (node.disabled) return
  if (props.multiple) return
  emit('update:modelValue', node.key)
  emit('change', node.key, node)
  if (props.closeOnSelect !== false) setOpen(false)
}

/** 多选 / 勾选：由 Tree 的 check 事件回传 keys */
const onCheck = (keys: Key[]) => {
  emit('update:modelValue', keys)
  const last = keys.length ? (labelMap.value.has(keys[keys.length - 1]) ? keys[keys.length - 1] : null) : null
  emit('change', keys, last !== null ? { key: last, label: labelMap.value.get(last) ?? '' } : null)
  if (props.closeOnSelect === true) setOpen(false)
}

const clear = (event?: MouseEvent) => {
  event?.stopPropagation()
  const next = props.multiple ? [] : null
  emit('update:modelValue', next)
  emit('change', next, null)
  emit('clear')
}

const removeTag = (key: Key) => {
  if (props.disabled || !props.multiple) return
  const next = selectedKeys.value.filter((k) => k !== key)
  emit('update:modelValue', next)
  emit('change', next, null)
}

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    m(`status-${props.status}`),
    is('open', open.value),
    is('disabled', props.disabled),
    is('multiple', props.multiple),
    is('placeholder', !hasValue.value),
  ),
)

watch(
  () => props.data,
  () => {
    if (open.value) nextTick(() => floating.update())
  },
)

defineExpose({ open: () => setOpen(true), close: () => setOpen(false) })
</script>

<template>
  <div
    v-bind="$attrs"
    ref="triggerRef"
    :class="classes"
    role="combobox"
    :aria-expanded="open"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : 0"
    @click="toggle"
    @keydown.enter.prevent="toggle"
    @keydown.space.prevent="toggle"
  >
    <div :class="e('value')">
      <template v-if="multiple && hasValue">
        <span v-for="tag in displayTags" :key="String(tag.key)" :class="e('tag')">
          {{ tag.label }}
          <button
            v-if="!disabled"
            type="button"
            :class="e('tag-close')"
            :aria-label="locale.remove"
            @click.stop="removeTag(tag.key)"
          >
            <CgxIcon name="close" :size="9" :stroke-width="2.6" />
          </button>
        </span>
        <span v-if="restCount > 0" :class="e('rest')">+{{ restCount }}</span>
      </template>
      <template v-else-if="hasValue">{{ displayTags[0]?.label }}</template>
      <span v-else :class="e('placeholder')">{{ placeholder }}</span>
    </div>

    <span :class="e('suffix')">
      <button
        v-if="clearable && hasValue && !disabled"
        type="button"
        :class="e('clear')"
        :aria-label="locale.clear"
        tabindex="-1"
        @mousedown.prevent
        @click="clear"
      >
        <CgxIcon name="close" :size="11" :stroke-width="2.4" />
      </button>
      <CgxIcon
        :class="join(e('arrow'), is('open', open) && 'cgx-is-open')"
        name="chevron-down"
        :size="14"
        :stroke-width="1.8"
      />
    </span>

    <input v-if="name" type="hidden" :name="name" :value="String(modelValue ?? '')" />
  </div>

  <Teleport to="body">
    <transition name="cgx-zoom">
      <div
        v-if="open"
        ref="panelRef"
        :class="b('panel')"
        :style="panelStyle"
        @click.stop
      >
        <CgxTree
          :data="data"
          :checkable="checkable || multiple"
          :selected-key="multiple ? null : selectedKeys[0] ?? null"
          :checked-keys="multiple ? selectedKeys : []"
          :height="dropdownHeight - 16"
          :virtual-threshold="virtualThreshold"
          :empty-text="emptyText"
          :show-line="false"
          :lazy="lazy"
          :load-data="loadData"
          @node-click="onNodeClick"
          @update:checked-keys="onCheck"
          @load-error="(node, error) => emit('load-error', node, error)"
        />
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-tree-select {
  --cgx-tree-select-border: var(--cgx-color-border);

  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: var(--cgx-control-height-md);
  padding: 4px 10px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-tree-select-border);
  border-radius: var(--cgx-radius-md);
  cursor: pointer;
  outline: none;
  transition: border-color var(--cgx-duration-fast) var(--cgx-ease),
    box-shadow var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-tree-select:hover:not(.cgx-is-disabled) {
  border-color: var(--cgx-color-border-strong);
}

.cgx-tree-select.cgx-is-open {
  border-color: var(--cgx-color-primary);
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-tree-select.cgx-is-disabled {
  background: var(--cgx-color-surface-2);
  opacity: 0.68;
  cursor: not-allowed;
}

.cgx-tree-select--status-error {
  --cgx-tree-select-border: var(--cgx-color-danger);
}

.cgx-tree-select__value {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  flex: 1;
  min-width: 0;
}

.cgx-tree-select__placeholder {
  color: var(--cgx-color-text-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-tree-select__tag {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 20px;
  padding: 0 5px 0 7px;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  border: 1px solid var(--cgx-color-primary-border);
  border-radius: var(--cgx-radius-sm);
}

.cgx-tree-select__tag-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
  padding: 0;
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  opacity: 0.6;
}

.cgx-tree-select__tag-close:hover {
  opacity: 1;
  background: color-mix(in srgb, var(--cgx-color-primary) 20%, transparent);
}

.cgx-tree-select__rest {
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
}

.cgx-tree-select__suffix {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-tree-select__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: var(--cgx-color-surface-2);
  border: 0;
  border-radius: 50%;
  cursor: pointer;
}

.cgx-tree-select__clear:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}

.cgx-tree-select__arrow {
  transition: transform var(--cgx-duration) var(--cgx-ease);
}

.cgx-tree-select__arrow.cgx-is-open {
  transform: rotate(180deg);
}

.cgx-tree-select--sm {
  min-height: var(--cgx-control-height-sm);
  padding: 2px 8px;
  font-size: var(--cgx-font-size-sm);
}

.cgx-tree-select--lg {
  min-height: var(--cgx-control-height-lg);
  padding: 6px 12px;
  font-size: var(--cgx-font-size-lg);
}

.cgx-tree-select__panel {
  z-index: var(--cgx-z-dropdown);
  padding: 8px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-lg);
  overflow: hidden;
}
</style>

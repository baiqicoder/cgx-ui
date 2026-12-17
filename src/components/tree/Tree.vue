<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useVirtualList } from '../../composables/use-virtual-list'
import { addUnit } from '../../utils'
import CgxIcon from '../icon/Icon.vue'
import CgxCheckbox from '../checkbox/Checkbox.vue'
import type { CheckState, FlatTreeNode, TreeNode } from './types'

defineOptions({ name: 'CgxTree' })

type Key = string | number

const props = withDefaults(
  defineProps<{
    data: TreeNode[]
    /** 展开的节点（v-model:expandedKeys） */
    expandedKeys?: Key[]
    /** 勾选的节点（v-model:checkedKeys） */
    checkedKeys?: Key[]
    /** 选中的节点（v-model:selectedKey） */
    selectedKey?: Key | null
    checkable?: boolean
    /** 默认全部展开 */
    defaultExpandAll?: boolean
    /** 默认展开的节点 */
    defaultExpandedKeys?: Key[]
    /** 勾选是否严格父子联动；false 时只影响自己 */
    checkStrictly?: boolean
    /** 显示连接线 */
    showLine?: boolean
    /** 缩进宽度 */
    indent?: number
    /** 开启虚拟滚动需要给 height */
    height?: number | string
    itemHeight?: number
    virtualThreshold?: number
    emptyText?: string
    /** 懒加载：没有 children 且未标记 isLeaf 的节点也显示展开箭头 */
    lazy?: boolean
    /** 异步加载子节点（配合 lazy）：在回调里给节点补 children 即可 */
    loadData?: (node: TreeNode) => Promise<unknown> | unknown
    /** 点击整行即选中 */
    selectable?: boolean
    /** 展开/收起动效 */
    animated?: boolean
  }>(),
  {
    indent: 18,
    itemHeight: 34,
    virtualThreshold: 80,
    emptyText: undefined,
    lazy: false,
    selectable: true,
    animated: true,
    checkStrictly: false,
  },
)

const emit = defineEmits<{
  (e: 'update:expandedKeys', keys: Key[]): void
  (e: 'update:checkedKeys', keys: Key[]): void
  (e: 'update:selectedKey', key: Key | null): void
  (e: 'node-click', node: TreeNode, flat: FlatTreeNode): void
  (e: 'check', keys: Key[], node: TreeNode, checked: boolean): void
  (e: 'expand', keys: Key[], node: TreeNode, expanded: boolean): void
  (e: 'load-error', node: TreeNode, error: unknown): void
}>()

const { b, e, m, is, join, cssVars } = useNamespace('tree')
const { locale } = useLocale()
/** 没传 emptyText 时用文案包里的空态文案 */
const emptyText = computed(() => props.emptyText ?? locale.value.treeEmpty)

/** ---------------- 展开状态 ---------------- */
const collectKeys = (nodes: TreeNode[], out: Key[] = []): Key[] => {
  for (const n of nodes) {
    if (n.children?.length) {
      out.push(n.key)
      collectKeys(n.children, out)
    }
  }
  return out
}

const innerExpanded = ref<Key[]>(
  props.defaultExpandAll
    ? collectKeys(props.data)
    : (props.defaultExpandedKeys ?? props.expandedKeys ?? []),
)

const expandedKeys = computed<Key[]>(() => props.expandedKeys ?? innerExpanded.value)
const expandedSet = computed(() => new Set(expandedKeys.value))

watch(
  () => props.data,
  () => {
    if (props.defaultExpandAll) innerExpanded.value = collectKeys(props.data)
  },
)

const setExpanded = (keys: Key[]) => {
  if (props.expandedKeys === undefined) innerExpanded.value = keys
  emit('update:expandedKeys', keys)
}

/** ---------------- 懒加载 ---------------- */
/** 懒加载模式下：没有 children 且未显式标记为叶子，就当作可展开 */
const isLazyExpandable = (node: TreeNode) =>
  props.lazy && !node.isLeaf && !node.children?.length

const loadingKeys = ref<Key[]>([])
const isLoading = (key: Key) => loadingKeys.value.includes(key)

/** ---------------- 扁平化 ---------------- */
const flatNodes = computed<FlatTreeNode[]>(() => {
  const out: FlatTreeNode[] = []
  const walk = (nodes: TreeNode[], level: number, parentKey: Key | null) => {
    nodes.forEach((node, i) => {
      const hasChildren = !!node.children?.length || isLazyExpandable(node)
      const expanded = expandedSet.value.has(node.key)
      out.push({
        node,
        key: node.key,
        level,
        parentKey,
        expanded,
        hasChildren,
        lastChild: i === nodes.length - 1,
      })
      if (node.children?.length && expanded) walk(node.children, level + 1, node.key)
    })
  }
  walk(props.data, 0, null)
  return out
})

/** ---------------- 勾选状态 ---------------- */
const parentMap = computed(() => {
  const map = new Map<Key, Key | null>()
  const walk = (nodes: TreeNode[], parent: Key | null) => {
    for (const n of nodes) {
      map.set(n.key, parent)
      if (n.children?.length) walk(n.children, n.key)
    }
  }
  walk(props.data, null)
  return map
})

const nodeMap = computed(() => {
  const map = new Map<Key, TreeNode>()
  const walk = (nodes: TreeNode[]) => {
    for (const n of nodes) {
      map.set(n.key, n)
      if (n.children?.length) walk(n.children)
    }
  }
  walk(props.data)
  return map
})

const innerChecked = ref<Key[]>(props.checkedKeys ?? [])
const checkedKeys = computed<Key[]>(() => props.checkedKeys ?? innerChecked.value)
const checkedSet = computed(() => new Set(checkedKeys.value))

const descendantsOf = (node: TreeNode): Key[] => {
  const out: Key[] = []
  const walk = (nodes: TreeNode[]) => {
    for (const n of nodes) {
      if (!n.disabled) out.push(n.key)
      if (n.children?.length) walk(n.children)
    }
  }
  if (node.children?.length) walk(node.children)
  return out
}

const checkState = (node: TreeNode): CheckState => {
  if (props.checkStrictly) return checkedSet.value.has(node.key) ? 'checked' : 'unchecked'
  if (!node.children?.length) return checkedSet.value.has(node.key) ? 'checked' : 'unchecked'

  const kids = descendantsOf(node)
  if (!kids.length) return checkedSet.value.has(node.key) ? 'checked' : 'unchecked'
  const hit = kids.filter((k) => checkedSet.value.has(k)).length
  if (hit === 0) return checkedSet.value.has(node.key) ? 'checked' : 'unchecked'
  if (hit === kids.length) return 'checked'
  return 'indeterminate'
}

const setChecked = (keys: Key[]) => {
  if (props.checkedKeys === undefined) innerChecked.value = keys
  emit('update:checkedKeys', keys)
}

const toggleCheck = (node: TreeNode) => {
  if (node.disabled || node.disableCheckbox) return
  const state = checkState(node)
  const next = new Set(checkedKeys.value)
  const self = node.key
  const kids = descendantsOf(node)

  if (state === 'checked') {
    next.delete(self)
    kids.forEach((k) => next.delete(k))
  } else {
    next.add(self)
    kids.forEach((k) => next.add(k))
  }

  // 向上回溯父节点状态
  if (!props.checkStrictly) {
    let parent = parentMap.value.get(self) ?? null
    while (parent !== null) {
      const pNode = nodeMap.value.get(parent)
      if (pNode) {
        const pkids = descendantsOf(pNode)
        const allChecked = pkids.length > 0 && pkids.every((k) => next.has(k))
        if (allChecked) next.add(parent)
        else next.delete(parent)
      }
      parent = parentMap.value.get(parent) ?? null
    }
  }

  const arr = [...next]
  setChecked(arr)
  emit('check', arr, node, state !== 'checked')
}

/** ---------------- 选中 ---------------- */
const innerSelected = ref<Key | null>(props.selectedKey ?? null)
const selected = computed(() => (props.selectedKey !== undefined ? props.selectedKey : innerSelected.value))

const selectNode = (flat: FlatTreeNode) => {
  if (flat.node.disabled || !props.selectable) return
  if (props.selectedKey === undefined) innerSelected.value = flat.key
  emit('update:selectedKey', flat.key)
  emit('node-click', flat.node, flat)
}

const loadChildren = async (node: TreeNode) => {
  if (!props.loadData || isLoading(node.key)) return
  loadingKeys.value = [...loadingKeys.value, node.key]
  try {
    await props.loadData(node)
  } catch (error) {
    emit('load-error', node, error)
  } finally {
    loadingKeys.value = loadingKeys.value.filter((k) => k !== node.key)
  }
}

const toggleExpand = (flat: FlatTreeNode) => {
  if (!flat.hasChildren) return
  const set = new Set(expandedKeys.value)
  const next = !set.has(flat.key)
  if (next) set.add(flat.key)
  else set.delete(flat.key)
  setExpanded([...set])
  emit('expand', [...set], flat.node, next)
  // 懒加载：展开时还没拿到子节点就去拉一次
  if (next && !flat.node.children?.length) void loadChildren(flat.node)
}

const onRowClick = (flat: FlatTreeNode) => {
  selectNode(flat)
  if (flat.hasChildren) toggleExpand(flat)
}

/** ---------------- 虚拟滚动 ---------------- */
const useVirtual = computed(
  () => !!props.height && flatNodes.value.length > props.virtualThreshold,
)

const viewportRef = ref<HTMLElement | null>(null)
const virtual = useVirtualList(flatNodes, {
  itemHeight: props.itemHeight,
  overscan: 8,
})

watch(
  viewportRef,
  (el) => {
    if (el) virtual.containerRef.value = el
  },
  { flush: 'post' },
)

const rows = computed(() => {
  if (useVirtual.value) {
    return virtual.visibleItems.value.map((v) => ({ flat: v.item, top: v.top }))
  }
  return flatNodes.value.map((f, i) => ({ flat: f, top: i * props.itemHeight }))
})

const viewportStyle = computed(() =>
  props.height
    ? { height: addUnit(props.height) }
    : {},
)

const spacerStyle = computed(() => ({ height: `${flatNodes.value.length * props.itemHeight}px` }))

const rowStyle = (top: number) =>
  useVirtual.value ? { transform: `translateY(${top}px)` } : {}

const style = computed(() =>
  cssVars({
    indent: `${props.indent}px`,
    itemHeight: `${props.itemHeight}px`,
  }),
)

const classes = computed(() =>
  join(
    b(),
    is('line', props.showLine),
    is('virtual', useVirtual.value),
    is('animated', props.animated),
  ),
)

defineExpose({
  /** 展开全部 */
  expandAll: () => setExpanded(collectKeys(props.data)),
  /** 收起全部 */
  collapseAll: () => setExpanded([]),
  /** 勾选全部 */
  checkAll: () => setChecked([...nodeMap.value.keys()]),
  /** 清空勾选 */
  clearChecked: () => setChecked([]),
  scrollToKey: (key: Key) => {
    const idx = flatNodes.value.findIndex((f) => f.key === key)
    if (idx > -1) virtual.scrollToIndex(idx, 'auto')
  },
  expandedKeys,
  checkedKeys,
})
</script>

<template>
  <div :class="classes" :style="style">
    <div
      ref="viewportRef"
      :class="join(e('viewport'), useVirtual && 'cgx-scroll')"
      :style="viewportStyle"
      role="tree"
      @scroll="useVirtual && virtual.onScroll($event)"
    >
      <div :class="e('spacer')" :style="useVirtual ? spacerStyle : {}">
        <div
          v-for="row in rows"
          :key="String(row.flat.key)"
          :class="
            join(
              e('node'),
              is('selected', selected === row.flat.key),
              is('disabled', row.flat.node.disabled),
              is('expanded', row.flat.expanded),
              is('virtual', useVirtual),
            )
          "
          :style="rowStyle(row.top)"
          role="treeitem"
          :aria-expanded="row.flat.hasChildren ? row.flat.expanded : undefined"
          :aria-selected="selected === row.flat.key"
          :aria-level="row.flat.level + 1"
          @click="onRowClick(row.flat)"
        >
          <span
            :class="e('indent')"
            :style="{ width: `${row.flat.level * indent}px` }"
            aria-hidden="true"
          />

          <span
            :class="
              join(
                e('switcher'),
                is('leaf', !row.flat.hasChildren),
                is('loading', isLoading(row.flat.key)),
              )
            "
            role="button"
            :aria-label="row.flat.expanded ? locale.collapse : locale.expand"
            :aria-busy="isLoading(row.flat.key) || undefined"
            @click.stop="toggleExpand(row.flat)"
          >
            <span
              v-if="isLoading(row.flat.key)"
              :class="e('spinner')"
              aria-hidden="true"
            />
            <CgxIcon
              v-else-if="row.flat.hasChildren"
              name="chevron-right"
              :size="12"
              :stroke-width="2.2"
            />
          </span>

          <CgxCheckbox
            v-if="checkable"
            :class="e('checkbox')"
            :model-value="checkState(row.flat.node) === 'checked'"
            :indeterminate="checkState(row.flat.node) === 'indeterminate'"
            :disabled="row.flat.node.disabled || row.flat.node.disableCheckbox"
            @click.stop
            @update:model-value="toggleCheck(row.flat.node)"
          />

          <CgxIcon
            v-if="row.flat.node.icon"
            :name="row.flat.node.icon"
            :size="15"
            :class="e('icon')"
          />

          <span :class="e('label')">
            <slot name="label" :node="row.flat.node" :flat="row.flat">
              {{ row.flat.node.label }}
            </slot>
          </span>

          <span v-if="$slots.extra" :class="e('extra')" @click.stop>
            <slot name="extra" :node="row.flat.node" :flat="row.flat" />
          </span>
        </div>
      </div>

      <div v-if="!flatNodes.length" :class="e('empty')">
        <slot name="empty">{{ emptyText }}</slot>
      </div>
    </div>
  </div>
</template>

<style>
.cgx-tree {
  --cgx-tree-indent: 18px;
  --cgx-tree-item-height: 34px;

  width: 100%;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text-2);
}

.cgx-tree__spinner {
  width: 10px;
  height: 10px;
  border: 1.6px solid var(--cgx-color-text-3);
  border-top-color: transparent;
  border-radius: 50%;
  animation: cgx-tree-spin 0.7s linear infinite;
}

@keyframes cgx-tree-spin {
  to {
    transform: rotate(360deg);
  }
}

.cgx-tree__viewport {
  position: relative;
  width: 100%;
  overflow: auto;
  overscroll-behavior: contain;
}

.cgx-tree__spacer {
  position: relative;
  width: 100%;
}

.cgx-tree__node {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: var(--cgx-tree-item-height);
  padding-right: 8px;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-tree.cgx-is-virtual .cgx-tree__node {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: var(--cgx-tree-item-height);
  will-change: transform;
}

.cgx-tree__node:hover {
  background: var(--cgx-color-surface-hover);
}

.cgx-tree__node.cgx-is-selected {
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  font-weight: 600;
}

.cgx-tree__node.cgx-is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.cgx-tree__indent {
  flex: none;
  height: 1px;
}

.cgx-tree__switcher {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 16px;
  height: 16px;
  color: var(--cgx-color-text-3);
  border-radius: var(--cgx-radius-sm);
  transition: transform var(--cgx-duration) var(--cgx-ease-out),
    background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-tree__switcher:hover:not(.cgx-is-leaf) {
  background: var(--cgx-color-surface-active);
}

.cgx-tree__node.cgx-is-expanded > .cgx-tree__switcher {
  transform: rotate(90deg);
}

/* 加载中不跟着展开态一起转，避免和自旋叠加 */
.cgx-tree__node.cgx-is-expanded > .cgx-tree__switcher.cgx-is-loading {
  transform: none;
}

.cgx-tree__switcher.cgx-is-leaf {
  visibility: hidden;
}

.cgx-tree__checkbox {
  flex: none;
  margin-right: 2px;
}

.cgx-tree__icon {
  flex: none;
  color: var(--cgx-color-text-3);
}

.cgx-tree__node.cgx-is-selected .cgx-tree__icon {
  color: var(--cgx-color-primary);
}

.cgx-tree__label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cgx-tree__extra {
  flex: none;
  display: flex;
  align-items: center;
  gap: 4px;
  opacity: 0;
  transition: opacity var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-tree__node:hover .cgx-tree__extra {
  opacity: 1;
}

/* 连接线 */
.cgx-tree.cgx-is-line .cgx-tree__node::before {
  content: '';
  position: absolute;
  left: calc(var(--cgx-tree-indent) * 0.5 + 4px);
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--cgx-color-border);
  opacity: 0.6;
  pointer-events: none;
}

.cgx-tree__empty {
  padding: var(--cgx-space-5);
  text-align: center;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
}
</style>

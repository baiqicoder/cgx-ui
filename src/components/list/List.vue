<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import CgxSpin from '../spin/Spin.vue'
import CgxEmpty from '../empty/Empty.vue'

defineOptions({ name: 'CgxList' })

type Row = Record<string, unknown>

const props = withDefaults(
  defineProps<{
    /** 数据源 */
    data?: Row[]
    /** 渲染每一项的字段名（配合 itemKey 做简单列表） */
    rowKey?: string
    bordered?: boolean
    /** 分隔线 */
    split?: boolean
    loading?: boolean
    size?: 'sm' | 'md' | 'lg'
    /** 空状态文字 */
    emptyText?: string
    /** 网格列数；数字或 { xs, sm, md, lg } */
    grid?: number | { xs?: number; sm?: number; md?: number; lg?: number }
    /** 斑马纹 */
    striped?: boolean
    /** 每项可点击 */
    clickable?: boolean
  }>(),
  { data: () => [], split: true, size: 'md', striped: false },
)

const emit = defineEmits<{
  (e: 'item-click', item: Row, index: number, event: MouseEvent): void
}>()

const { b, e, m, is, join } = useNamespace('list')
const { locale } = useLocale()
/** 没传 emptyText 时用文案包里的空态文案 */
const emptyText = computed(() => props.emptyText ?? locale.value.listEmpty)

const gridStyle = computed(() => {
  const g = props.grid
  if (!g) return {}
  if (typeof g === 'number') {
    return { '--cgx-list-cols': String(g) }
  }
  const out: Record<string, string> = {}
  if (g.xs) out['--cgx-list-cols'] = String(g.xs)
  if (g.sm) out['--cgx-list-cols-sm'] = String(g.sm)
  if (g.md) out['--cgx-list-cols-md'] = String(g.md)
  if (g.lg) out['--cgx-list-cols-lg'] = String(g.lg)
  return out
})

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    is('bordered', props.bordered),
    is('split', props.split),
    is('striped', props.striped),
    is('grid', !!props.grid),
    is('clickable', props.clickable),
  ),
)

const onItemClick = (item: Row, index: number, event: MouseEvent) => {
  emit('item-click', item, index, event)
}
</script>

<template>
  <div :class="classes">
    <header v-if="$slots.header" :class="e('header')">
      <slot name="header" />
    </header>

    <CgxSpin :spinning="loading" :wrapper="true">
      <div v-if="data.length" :class="e('body')" :style="gridStyle">
        <div
          v-for="(item, index) in data"
          :key="rowKey ? String(item[rowKey] ?? index) : index"
          :class="e('item')"
          @click="onItemClick(item, index, $event)"
        >
          <slot name="item" :item="item" :index="index">
            {{ rowKey ? item[rowKey] : '' }}
          </slot>
        </div>
      </div>

      <div v-else-if="!loading" :class="e('empty')">
        <slot name="empty">
          <CgxEmpty :description="emptyText" size="sm" variant="simple" />
        </slot>
      </div>
    </CgxSpin>

    <footer v-if="$slots.footer" :class="e('footer')">
      <slot name="footer" />
    </footer>
  </div>
</template>

<style>
.cgx-list {
  display: flex;
  flex-direction: column;
  width: 100%;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface);
  border-radius: var(--cgx-radius-md);
}

.cgx-list.cgx-is-bordered {
  border: 1px solid var(--cgx-color-border);
  overflow: hidden;
}

.cgx-list__header,
.cgx-list__footer {
  flex: none;
  padding: 12px 16px;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-sm);
  letter-spacing: 0.04em;
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface-2);
}

.cgx-list__header {
  border-bottom: 1px solid var(--cgx-color-border);
}

.cgx-list__footer {
  border-top: 1px solid var(--cgx-color-border);
}

.cgx-list__body {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

/* 网格模式 */
.cgx-list.cgx-is-grid .cgx-list__body {
  display: grid;
  grid-template-columns: repeat(var(--cgx-list-cols, 1), minmax(0, 1fr));
  gap: 1px;
  background: var(--cgx-color-border);
}

@media (min-width: 576px) {
  .cgx-list.cgx-is-grid .cgx-list__body {
    grid-template-columns: repeat(var(--cgx-list-cols-sm, var(--cgx-list-cols, 1)), minmax(0, 1fr));
  }
}

@media (min-width: 768px) {
  .cgx-list.cgx-is-grid .cgx-list__body {
    grid-template-columns: repeat(
      var(--cgx-list-cols-md, var(--cgx-list-cols-sm, var(--cgx-list-cols, 1))),
      minmax(0, 1fr)
    );
  }
}

@media (min-width: 992px) {
  .cgx-list.cgx-is-grid .cgx-list__body {
    grid-template-columns: repeat(
      var(--cgx-list-cols-lg, var(--cgx-list-cols-md, var(--cgx-list-cols-sm, var(--cgx-list-cols, 1)))),
      minmax(0, 1fr)
    );
  }
}

.cgx-list__item {
  padding: 14px 16px;
  background: var(--cgx-color-surface);
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-list.cgx-is-grid .cgx-list__item {
  background: var(--cgx-color-surface);
}

.cgx-list.cgx-is-split:not(.cgx-is-grid) .cgx-list__item + .cgx-list__item {
  border-top: 1px solid var(--cgx-color-border);
}

.cgx-list.cgx-is-striped:not(.cgx-is-grid) .cgx-list__item:nth-child(even) {
  background: var(--cgx-color-surface-2);
}

.cgx-list.cgx-is-clickable .cgx-list__item {
  cursor: pointer;
}

.cgx-list__item:hover {
  background: var(--cgx-color-surface-hover);
}

.cgx-list--sm .cgx-list__item {
  padding: 9px 12px;
  font-size: var(--cgx-font-size-sm);
}

.cgx-list--lg .cgx-list__item {
  padding: 20px 20px;
  font-size: var(--cgx-font-size-lg);
}

.cgx-list__empty {
  padding: var(--cgx-space-4);
}
</style>

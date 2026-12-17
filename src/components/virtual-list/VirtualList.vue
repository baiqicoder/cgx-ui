<script setup lang="ts" generic="T">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useVirtualList } from '../../composables/use-virtual-list'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxVirtualList' })

const props = withDefaults(
  defineProps<{
    items: T[]
    /** 固定行高（px）—— 固定行高才能 O(1) 算可见区间 */
    itemHeight?: number
    /** 视口高度，数字按 px */
    height?: number | string
    overscan?: number
    /** 距离底部多少 px 触发 load-more */
    loadMoreThreshold?: number
    /** 是否还有更多（配合 load-more 事件做无限滚动） */
    hasMore?: boolean
    /** 空状态文字 */
    emptyText?: string
  }>(),
  { itemHeight: 44, height: 320, overscan: 6, loadMoreThreshold: 120, hasMore: false },
)

const emit = defineEmits<{
  (e: 'load-more'): void
  (e: 'scroll', event: Event): void
}>()

const { b, e, join } = useNamespace('virtual-list')
const { locale } = useLocale()
/** 没传 emptyText 时用文案包里的空态文案 */
const emptyText = computed(() => props.emptyText ?? locale.value.empty)

const viewportRef = ref<HTMLElement | null>(null)

const virtual = useVirtualList(() => props.items, {
  itemHeight: props.itemHeight,
  overscan: props.overscan,
})

watch(
  viewportRef,
  (el) => {
    if (el) virtual.containerRef.value = el
  },
  { flush: 'post' },
)

const style = computed(() => ({
  height: addUnit(props.height),
}))

const spacerStyle = computed(() => ({ height: `${virtual.totalHeight.value}px` }))

const rowStyle = (top: number) => ({
  transform: `translateY(${top}px)`,
  height: `${props.itemHeight}px`,
})

let lastEmit = 0

const onScroll = (event: Event) => {
  virtual.onScroll(event)
  emit('scroll', event)

  if (!props.hasMore) return
  const el = event.target as HTMLElement
  const distance = el.scrollHeight - el.scrollTop - el.clientHeight
  const now = Date.now()
  // 节流 300ms，避免一次滚动触发多次请求
  if (distance < props.loadMoreThreshold && now - lastEmit > 300) {
    lastEmit = now
    emit('load-more')
  }
}

/** 暴露给外部：滚到指定行 */
defineExpose({
  scrollToIndex: virtual.scrollToIndex,
  scrollToTop: () => {
    if (viewportRef.value) viewportRef.value.scrollTop = 0
  },
  viewportRef,
})

onBeforeUnmount(() => {
  lastEmit = 0
})
</script>

<template>
  <div
    ref="viewportRef"
    :class="join(b(), 'cgx-scroll')"
    :style="style"
    @scroll="onScroll"
  >
    <div :class="e('spacer')" :style="spacerStyle">
      <div
        v-for="row in virtual.visibleItems.value"
        :key="row.index"
        :class="e('item')"
        :style="rowStyle(row.top)"
      >
        <slot :item="row.item" :index="row.index">{{ row.item }}</slot>
      </div>
    </div>

    <div v-if="!items.length" :class="e('empty')">
      <slot name="empty">{{ emptyText }}</slot>
    </div>

    <div v-if="hasMore" :class="e('footer')">
      <slot name="footer">{{ locale.loading }}…</slot>
    </div>
  </div>
</template>

<style>
.cgx-virtual-list {
  position: relative;
  width: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.cgx-virtual-list__spacer {
  position: relative;
  width: 100%;
}

.cgx-virtual-list__item {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  will-change: transform;
}

.cgx-virtual-list__empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
}

.cgx-virtual-list__footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-3);
  pointer-events: none;
}
</style>

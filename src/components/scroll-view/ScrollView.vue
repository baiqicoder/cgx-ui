<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit } from '../../utils'
import CgxScrollbar from '../scrollbar/Scrollbar.vue'
import type { ScrollViewDirection, ScrollViewScrollbarMode, ScrollViewState } from './types'

defineOptions({ name: 'CgxScrollView' })

const props = withDefaults(
  defineProps<{
    /** 固定高度 */
    height?: number | string
    /** 最大高度（内容不到高度时自动收缩） */
    maxHeight?: number | string
    /** 滚动方向：纵向 / 横向 / 双向 */
    direction?: ScrollViewDirection
    /** 滚动条模式：hover 悬停显现 / always 常驻 / hidden 隐藏 */
    scrollbar?: ScrollViewScrollbarMode
    /** 滚动条粗细 */
    scrollbarSize?: number
    /** 上下边缘渐隐，暗示「还有内容」 */
    fade?: boolean
    /** 渐隐高度 */
    fadeSize?: number
    /** scrollTo 系列方法是否平滑滚动 */
    smooth?: boolean
    /** 判定「到边」的容差（px） */
    reachOffset?: number
    /** 按住内容拖动即可滚动（默认开） */
    drag?: boolean
    /** 拖拽判定阈值（px）：移动不到这个距离仍算点击 */
    dragThreshold?: number
  }>(),
  {
    direction: 'vertical',
    scrollbar: 'hover',
    scrollbarSize: 10,
    fade: true,
    fadeSize: 24,
    smooth: true,
    reachOffset: 4,
    drag: true,
    dragThreshold: 3,
  },
)

const emit = defineEmits<{
  (e: 'scroll', state: ScrollViewState): void
  (e: 'reach-top'): void
  (e: 'reach-bottom'): void
  (e: 'reach-left'): void
  (e: 'reach-right'): void
}>()

const { b, m, join } = useNamespace('scroll-view')

const scrollbarRef = ref<InstanceType<typeof CgxScrollbar> | null>(null)

/** 内部真正的滚动元素（Scrollbar 暴露的 view） */
const view = (): HTMLElement | null => {
  const inst = scrollbarRef.value as unknown as { viewRef?: HTMLElement | null } | null
  return inst?.viewRef ?? null
}

const state = ref<ScrollViewState>({
  scrollTop: 0,
  scrollLeft: 0,
  scrollHeight: 0,
  scrollWidth: 0,
  clientHeight: 0,
  clientWidth: 0,
  progress: 0,
  atTop: true,
  atBottom: false,
  atLeft: true,
  atRight: false,
})

/** 首次同步只记状态，不触发 reach-* 事件 */
let ready = false

/** 读一次 DOM，算出进度与四条边，只在跨过边界时抛事件 */
const sync = (notify = true) => {
  const el = view()
  if (!el) return

  const prev = state.value
  const maxTop = el.scrollHeight - el.clientHeight
  const maxLeft = el.scrollWidth - el.clientWidth
  const tolerance = Math.max(1, props.reachOffset)

  const next: ScrollViewState = {
    scrollTop: el.scrollTop,
    scrollLeft: el.scrollLeft,
    scrollHeight: el.scrollHeight,
    scrollWidth: el.scrollWidth,
    clientHeight: el.clientHeight,
    clientWidth: el.clientWidth,
    progress: maxTop > 0 ? Math.min(1, Math.max(0, el.scrollTop / maxTop)) : 0,
    atTop: el.scrollTop <= tolerance,
    atBottom: maxTop <= tolerance || el.scrollTop >= maxTop - tolerance,
    atLeft: el.scrollLeft <= tolerance,
    atRight: maxLeft <= tolerance || el.scrollLeft >= maxLeft - tolerance,
  }
  state.value = next

  if (!notify || !ready) return
  if (next.atTop && !prev.atTop) emit('reach-top')
  if (next.atBottom && !prev.atBottom) emit('reach-bottom')
  if (next.atLeft && !prev.atLeft) emit('reach-left')
  if (next.atRight && !prev.atRight) emit('reach-right')
}

const onScroll = () => {
  sync()
  emit('scroll', { ...state.value })
}

/** ---- 内容 / 容器尺寸变化都要重算边界 ---- */
let ro: ResizeObserver | null = null
let mo: MutationObserver | null = null

const observe = () => {
  const el = view()
  if (!el || typeof ResizeObserver === 'undefined') return

  ro?.disconnect()
  ro = new ResizeObserver(() => sync(false))
  ro.observe(el)
  for (const child of Array.from(el.children)) ro.observe(child)

  // 内容增删（加载更多 / 列表刷新）时重新观察新节点，并重算边界
  if (typeof MutationObserver === 'undefined') return
  mo?.disconnect()
  mo = new MutationObserver(() => {
    observe()
    sync(false)
  })
  mo.observe(el, { childList: true })
}

onMounted(() => {
  nextTick(() => {
    sync(false)
    ready = true
    observe()
  })
})

onBeforeUnmount(() => {
  ro?.disconnect()
  ro = null
  mo?.disconnect()
  mo = null
})

watch(
  () => [props.height, props.maxHeight, props.direction, props.reachOffset],
  () => nextTick(() => sync(false)),
)

/** ---- 对外方法 ---- */
const behavior = (value?: ScrollBehavior): ScrollBehavior => value ?? (props.smooth ? 'smooth' : 'auto')

const scrollTo = (options: number | ScrollToOptions, scrollBehavior?: ScrollBehavior) => {
  const el = view()
  if (!el) return
  const opts = typeof options === 'number' ? { top: options } : options
  el.scrollTo({ behavior: behavior(scrollBehavior), ...opts })
}

const scrollToTop = (scrollBehavior?: ScrollBehavior) => scrollTo({ top: 0 }, scrollBehavior)
const scrollToBottom = (scrollBehavior?: ScrollBehavior) => scrollTo({ top: 9999999 }, scrollBehavior)
const scrollToLeft = (scrollBehavior?: ScrollBehavior) => scrollTo({ left: 0 }, scrollBehavior)
const scrollToRight = (scrollBehavior?: ScrollBehavior) => scrollTo({ left: 9999999 }, scrollBehavior)

/** 把某个元素（或选择器）滚到可见 */
const scrollIntoView = (
  target: string | HTMLElement,
  block: ScrollLogicalPosition = 'nearest',
  inline: ScrollLogicalPosition = 'nearest',
) => {
  const el = view()
  if (!el) return
  const node = typeof target === 'string' ? el.querySelector<HTMLElement>(target) : target
  node?.scrollIntoView({ block, inline, behavior: behavior() })
}

const classes = computed(() =>
  join(b(), m(props.direction), m(`scrollbar-${props.scrollbar}`), props.fade ? m('fade') : ''),
)

const rootStyle = computed(() => ({
  '--cgx-scroll-view-fade-top': props.fade && !state.value.atTop ? addUnit(props.fadeSize) : '0px',
  '--cgx-scroll-view-fade-bottom': props.fade && !state.value.atBottom ? addUnit(props.fadeSize) : '0px',
}))

defineExpose({
  scrollTo,
  scrollToTop,
  scrollToBottom,
  scrollToLeft,
  scrollToRight,
  scrollIntoView,
  /** 内容 / 尺寸变了手动同步一次 */
  update: () => sync(false),
  /** 内部滚动元素 */
  getView: view,
  /** 当前滚动状态（只读快照） */
  getState: () => ({ ...state.value }),
})
</script>

<template>
  <div
    :class="classes"
    :style="rootStyle"
  >
    <CgxScrollbar
      ref="scrollbarRef"
      :height="height"
      :max-height="maxHeight"
      :size="scrollbarSize"
      :always="scrollbar === 'always'"
      :drag="drag"
      :drag-threshold="dragThreshold"
      @scroll="onScroll"
    >
      <slot />
    </CgxScrollbar>
  </div>
</template>

<style>
.cgx-scroll-view {
  position: relative;
  max-width: 100%;
  /* 作为 flex 子项时允许收缩，否则内容会把容器撑开、永远滚不动 */
  min-width: 0;
  min-height: 0;
}

/* 撑满父容器时，内部滚动区跟着长 */
.cgx-scroll-view > .cgx-scrollbar {
  height: 100%;
}

/* 只允许一个方向溢出，另一个方向裁掉，避免意外出现横向滚动条 */
.cgx-scroll-view--vertical .cgx-scrollbar__view {
  overflow-x: hidden;
}

.cgx-scroll-view--horizontal .cgx-scrollbar__view {
  overflow-y: hidden;
}

.cgx-scroll-view--scrollbar-hidden .cgx-scrollbar__track-y,
.cgx-scroll-view--scrollbar-hidden .cgx-scrollbar__track-x {
  display: none;
}

/* 上下边缘渐隐：滚到顶 / 底时对应一侧的遮罩归零 */
.cgx-scroll-view--fade .cgx-scrollbar__view {
  -webkit-mask-image: linear-gradient(
    to bottom,
    transparent 0,
    #000 var(--cgx-scroll-view-fade-top, 0px),
    #000 calc(100% - var(--cgx-scroll-view-fade-bottom, 0px)),
    transparent 100%
  );
  mask-image: linear-gradient(
    to bottom,
    transparent 0,
    #000 var(--cgx-scroll-view-fade-top, 0px),
    #000 calc(100% - var(--cgx-scroll-view-fade-bottom, 0px)),
    transparent 100%
  );
}
</style>

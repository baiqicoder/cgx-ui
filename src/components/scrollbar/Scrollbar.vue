<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit, rafThrottle } from '../../utils'

defineOptions({ name: 'CgxScrollbar' })

const props = withDefaults(
  defineProps<{
    /** 固定高度 */
    height?: number | string
    /** 最大高度 */
    maxHeight?: number | string
    /** 滚动条粗细 */
    size?: number
    /** 始终显示（否则 hover / 滚动时才显现） */
    always?: boolean
    /** 滚动条最小长度 */
    minThumb?: number
    /** 停止滚动后滚动条继续停留的时间（ms），0 = 不自动隐藏 */
    idleHide?: number
  }>(),
  { size: 10, always: false, minThumb: 24, idleHide: 900 },
)

const emit = defineEmits<{ (e: 'scroll', event: Event): void }>()

const { b, e, is, join, cssVars } = useNamespace('scrollbar')

const rootRef = ref<HTMLElement | null>(null)
const viewRef = ref<HTMLElement | null>(null)

const thumbV = ref({ height: 0, top: 0 })
const thumbH = ref({ width: 0, left: 0 })
/** 指针是否停在组件上 */
const hovering = ref(false)
/** 刚滚动过：短暂亮出滚动条，之后自动淡出（macOS 风格） */
const scrolling = ref(false)
const dragging = ref(false)
const overflowX = ref(false)
const overflowY = ref(false)

/** 度量：只在滚动 / 尺寸变化时算，读写分离避免布局抖动 */
const measure = () => {
  const el = viewRef.value
  if (!el) return
  const { scrollTop, scrollLeft, scrollHeight, scrollWidth, clientHeight, clientWidth } = el

  overflowY.value = scrollHeight - clientHeight > 1
  overflowX.value = scrollWidth - clientWidth > 1

  if (overflowY.value) {
    const ratio = clientHeight / scrollHeight
    const h = Math.max(props.minThumb, ratio * clientHeight)
    const maxTop = clientHeight - h
    const top = scrollHeight === clientHeight ? 0 : (scrollTop / (scrollHeight - clientHeight)) * maxTop
    thumbV.value = { height: h, top }
  } else {
    thumbV.value = { height: 0, top: 0 }
  }

  if (overflowX.value) {
    const ratio = clientWidth / scrollWidth
    const w = Math.max(props.minThumb, ratio * clientWidth)
    const maxLeft = clientWidth - w
    const left = scrollWidth === clientWidth ? 0 : (scrollLeft / (scrollWidth - clientWidth)) * maxLeft
    thumbH.value = { width: w, left }
  } else {
    thumbH.value = { width: 0, left: 0 }
  }
}

let hideTimer: ReturnType<typeof setTimeout> | null = null

/** 滚动时把滚动条亮一下，停手后再淡出 */
const flash = () => {
  if (props.always || !props.idleHide) return
  scrolling.value = true
  if (hideTimer) clearTimeout(hideTimer)
  hideTimer = setTimeout(() => {
    scrolling.value = false
    hideTimer = null
  }, props.idleHide)
}

const onScroll = rafThrottle((event: Event) => {
  measure()
  flash()
  emit('scroll', event)
})

/** ---- 拖动 ---- */
type Axis = 'y' | 'x'
let dragState: {
  axis: Axis
  startPos: number
  startScroll: number
  trackSize: number
  thumbSize: number
  scrollSize: number
} | null = null

const onThumbDown = (axis: Axis) => (event: PointerEvent) => {
  event.preventDefault()
  event.stopPropagation()
  const el = viewRef.value
  if (!el) return
  dragging.value = true
  const horizontal = axis === 'x'
  dragState = {
    axis,
    startPos: horizontal ? event.clientX : event.clientY,
    startScroll: horizontal ? el.scrollLeft : el.scrollTop,
    trackSize: horizontal ? el.clientWidth : el.clientHeight,
    thumbSize: horizontal ? thumbH.value.width : thumbV.value.height,
    scrollSize: horizontal ? el.scrollWidth : el.scrollHeight,
  }
  window.addEventListener('pointermove', onThumbMove)
  window.addEventListener('pointerup', onThumbUp, { once: true })
}

const onThumbMove = (event: PointerEvent) => {
  const el = viewRef.value
  if (!el || !dragState) return
  const horizontal = dragState.axis === 'x'
  const delta = (horizontal ? event.clientX : event.clientY) - dragState.startPos
  const maxThumbTravel = dragState.trackSize - dragState.thumbSize
  if (maxThumbTravel <= 0) return
  const scrollDelta = (delta / maxThumbTravel) * (dragState.scrollSize - dragState.trackSize)
  if (horizontal) el.scrollLeft = dragState.startScroll + scrollDelta
  else el.scrollTop = dragState.startScroll + scrollDelta
}

const onThumbUp = () => {
  dragging.value = false
  dragState = null
  window.removeEventListener('pointermove', onThumbMove)
}

/** 点击轨道跳转 */
const onTrackDown = (axis: Axis) => (event: PointerEvent) => {
  const el = viewRef.value
  if (!el) return
  const horizontal = axis === 'x'
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const pos = horizontal ? event.clientX - rect.left : event.clientY - rect.top
  const trackSize = horizontal ? el.clientWidth : el.clientHeight
  const ratio = pos / trackSize
  if (horizontal) el.scrollLeft = ratio * (el.scrollWidth - el.clientWidth)
  else el.scrollTop = ratio * (el.scrollHeight - el.clientHeight)
}

let ro: ResizeObserver | null = null

onMounted(() => {
  const el = viewRef.value
  if (!el) return
  measure()
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => measure())
    ro.observe(el)
    // 内容高度变化也要重算
    for (const child of Array.from(el.children)) ro.observe(child as Element)
  }
})

onBeforeUnmount(() => {
  ro?.disconnect()
  ro = null
  if (hideTimer) clearTimeout(hideTimer)
  hideTimer = null
  window.removeEventListener('pointermove', onThumbMove)
})

watch(
  () => [props.height, props.maxHeight],
  () => requestAnimationFrame(measure),
)

const style = computed(() =>
  cssVars({
    size: addUnit(props.size),
  }),
)

const viewStyle = computed(() => ({
  height: addUnit(props.height),
  maxHeight: addUnit(props.maxHeight),
}))

const classes = computed(() =>
  join(
    b(),
    is('active', hovering.value || dragging.value || scrolling.value || props.always),
    is('dragging', dragging.value),
  ),
)

defineExpose({
  scrollTo: (opts: ScrollToOptions) => viewRef.value?.scrollTo(opts),
  viewRef,
  update: measure,
})
</script>

<template>
  <div
    ref="rootRef"
    :class="classes"
    :style="style"
    @mouseenter="hovering = true"
    @mouseleave="hovering = false"
  >
    <div
      ref="viewRef"
      :class="e('view')"
      :style="viewStyle"
      @scroll="onScroll"
    >
      <slot />
    </div>

    <div
      v-if="overflowY"
      :class="e('track-y')"
      @pointerdown="onTrackDown('y')"
    >
      <div
        :class="e('thumb-y')"
        :style="{ height: `${thumbV.height}px`, transform: `translateY(${thumbV.top}px)` }"
        @pointerdown="onThumbDown('y')"
      />
    </div>

    <div
      v-if="overflowX"
      :class="e('track-x')"
      @pointerdown="onTrackDown('x')"
    >
      <div
        :class="e('thumb-x')"
        :style="{ width: `${thumbH.width}px`, transform: `translateX(${thumbH.left}px)` }"
        @pointerdown="onThumbDown('x')"
      />
    </div>
  </div>
</template>

<style>
.cgx-scrollbar {
  /* 可调项：粗细 / 内缩 / 滑块三态颜色 / 轨道底色 */
  --cgx-scrollbar-size: 10px;
  --cgx-scrollbar-inset: 2px;
  --cgx-scrollbar-thumb: var(--cgx-color-border-strong);
  --cgx-scrollbar-thumb-hover: var(--cgx-color-text-3);
  --cgx-scrollbar-thumb-active: var(--cgx-color-primary);
  --cgx-scrollbar-track: transparent;
  --cgx-scrollbar-track-hover: var(--cgx-color-primary-soft);
  --cgx-scrollbar-radius: var(--cgx-radius-full);
  position: relative;
  overflow: hidden;
  max-width: 100%;
}

.cgx-scrollbar__view {
  width: 100%;
  height: 100%;
  overflow: auto;
  /* 隐藏原生滚动条，用自绘的替代 */
  scrollbar-width: none;
  -ms-overflow-style: none;
  overscroll-behavior: contain;
}

.cgx-scrollbar__view::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}

.cgx-scrollbar__track-y,
.cgx-scrollbar__track-x {
  position: absolute;
  z-index: 2;
  border-radius: var(--cgx-scrollbar-radius);
  background: var(--cgx-scrollbar-track);
  opacity: 0;
  transition:
    opacity var(--cgx-duration) var(--cgx-ease),
    background-color var(--cgx-duration) var(--cgx-ease);
  /* 覆盖层：不抢内容的指针事件，也不触发页面滚动 */
  touch-action: none;
}

.cgx-scrollbar.cgx-is-active .cgx-scrollbar__track-y,
.cgx-scrollbar.cgx-is-active .cgx-scrollbar__track-x {
  opacity: 1;
}

/* 指针压到轨道上时，给一层很淡的底，提示「这里能拖」 */
.cgx-scrollbar__track-y:hover,
.cgx-scrollbar__track-x:hover {
  background: var(--cgx-scrollbar-track-hover);
}

.cgx-scrollbar__track-y {
  top: var(--cgx-scrollbar-inset);
  right: var(--cgx-scrollbar-inset);
  bottom: var(--cgx-scrollbar-inset);
  width: var(--cgx-scrollbar-size);
}

.cgx-scrollbar__track-x {
  left: var(--cgx-scrollbar-inset);
  right: var(--cgx-scrollbar-inset);
  bottom: var(--cgx-scrollbar-inset);
  height: var(--cgx-scrollbar-size);
}

.cgx-scrollbar__thumb-y,
.cgx-scrollbar__thumb-x {
  position: absolute;
  background: var(--cgx-scrollbar-thumb);
  /* 透明边框 + padding-box：滑块比轨道细一圈，hover 时再「变粗」 */
  background-clip: padding-box;
  border: 2px solid transparent;
  border-radius: var(--cgx-scrollbar-radius);
  cursor: grab;
  will-change: transform;
  transition:
    background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-width var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-scrollbar__thumb-y {
  left: 0;
  right: 0;
  top: 0;
}

.cgx-scrollbar__thumb-x {
  top: 0;
  bottom: 0;
  left: 0;
}

.cgx-scrollbar__thumb-y:hover,
.cgx-scrollbar__thumb-x:hover {
  background: var(--cgx-scrollbar-thumb-hover);
  border-width: 1px;
}

.cgx-scrollbar.cgx-is-dragging .cgx-scrollbar__thumb-y,
.cgx-scrollbar.cgx-is-dragging .cgx-scrollbar__thumb-x {
  background: var(--cgx-scrollbar-thumb-active);
  border-width: 1px;
  cursor: grabbing;
}
</style>

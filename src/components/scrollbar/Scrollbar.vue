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
    /** 始终显示（否则 hover 才显现） */
    always?: boolean
    /** 滚动条最小长度 */
    minThumb?: number
  }>(),
  { size: 8, always: false, minThumb: 24 },
)

const emit = defineEmits<{ (e: 'scroll', event: Event): void }>()

const { b, e, is, join, cssVars } = useNamespace('scrollbar')

const rootRef = ref<HTMLElement | null>(null)
const viewRef = ref<HTMLElement | null>(null)

const thumbV = ref({ height: 0, top: 0 })
const thumbH = ref({ width: 0, left: 0 })
const active = ref(false)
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

const onScroll = rafThrottle((event: Event) => {
  measure()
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
  join(b(), is('active', active.value || dragging.value || props.always), is('dragging', dragging.value)),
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
    @mouseenter="active = true"
    @mouseleave="active = false"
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
  --cgx-scrollbar-size: 8px;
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
  border-radius: var(--cgx-radius-full);
  opacity: 0;
  transition: opacity var(--cgx-duration) var(--cgx-ease);
}

.cgx-scrollbar.cgx-is-active .cgx-scrollbar__track-y,
.cgx-scrollbar.cgx-is-active .cgx-scrollbar__track-x {
  opacity: 1;
}

.cgx-scrollbar__track-y {
  top: 2px;
  right: 2px;
  bottom: 2px;
  width: var(--cgx-scrollbar-size);
}

.cgx-scrollbar__track-x {
  left: 2px;
  right: 2px;
  bottom: 2px;
  height: var(--cgx-scrollbar-size);
}

.cgx-scrollbar__thumb-y,
.cgx-scrollbar__thumb-x {
  position: absolute;
  background: var(--cgx-color-border-strong);
  border-radius: var(--cgx-radius-full);
  cursor: grab;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease);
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
  background: var(--cgx-color-text-3);
}

.cgx-scrollbar.cgx-is-dragging .cgx-scrollbar__thumb-y,
.cgx-scrollbar.cgx-is-dragging .cgx-scrollbar__thumb-x {
  background: var(--cgx-color-primary);
  cursor: grabbing;
}
</style>

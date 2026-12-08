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
    /** 按住内容拖动即可滚动（左键拖拽） */
    drag?: boolean
    /** 拖拽判定阈值（px）：移动不到这个距离仍算点击，不进入拖动 */
    dragThreshold?: number
  }>(),
  { size: 10, always: false, minThumb: 24, idleHide: 900, drag: false, dragThreshold: 3 },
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
/** 正在按住内容拖动（不是拖滑块） */
const dragScrolling = ref(false)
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

/* ---- 拖动滑块 ----
 * 竖条只能上下拖，横条只能左右拖；两者共用一套换算：
 *   滑块位移 / 滑块可移动距离 = 内容滚动量 / 内容可滚动距离
 *
 * 注意：处理函数是「两参数」形式 (axis, event)，模板里必须写成
 *   @pointerdown="onThumbDown('y', $event)"
 * 早期写成 onThumbDown('y') 只拿到了它返回的函数，函数体根本没执行，
 * 表现就是滑块点得中、拖不动。
 */
type Axis = 'y' | 'x'

let dragState: {
  axis: Axis
  startPos: number
  startScroll: number
  /** 滑块在轨道里能移动的距离 */
  travel: number
  /** 内容能滚动的距离 */
  range: number
} | null = null

/** 按指针位置换算并写入滚动量 */
const applyDrag = (axis: Axis, clientPos: number) => {
  const el = viewRef.value
  if (!el || !dragState) return
  const { travel, range, startPos, startScroll } = dragState
  if (travel <= 0 || range <= 0) return
  const next = startScroll + ((clientPos - startPos) / travel) * range
  if (axis === 'x') el.scrollLeft = next
  else el.scrollTop = next
}

const onDragMove = (event: PointerEvent) => {
  if (!dragState) return
  applyDrag(dragState.axis, dragState.axis === 'x' ? event.clientX : event.clientY)
}

const onDragUp = () => {
  dragging.value = false
  dragState = null
  window.removeEventListener('pointermove', onDragMove)
  window.removeEventListener('pointerup', onDragUp)
  window.removeEventListener('pointercancel', onDragUp)
}

/**
 * 开始拖：grab = 'thumb' 从滑块当前位置开始；'track' 先把滑块挪到指针处再接着拖。
 * 尺寸一律取真实 DOM（offsetHeight / clientHeight），不假设 box-sizing，
 * 否则滑块会「拖不到底」或「提前到底」。
 */
const startDrag = (axis: Axis, event: PointerEvent, grab: 'thumb' | 'track') => {
  const el = viewRef.value
  if (!el || event.button !== 0) return
  const horizontal = axis === 'x'
  const host = event.currentTarget as HTMLElement
  const track = grab === 'track' ? host : (host.parentElement as HTMLElement | null)
  if (!track) return

  const viewSize = horizontal ? el.clientWidth : el.clientHeight
  const scrollSize = horizontal ? el.scrollWidth : el.scrollHeight
  const range = scrollSize - viewSize
  // 没有可滚动的余地，交给浏览器默认行为
  if (range <= 0) return

  const thumbEl = (grab === 'thumb' ? host : track.firstElementChild) as HTMLElement | null
  const measured = thumbEl ? (horizontal ? thumbEl.offsetWidth : thumbEl.offsetHeight) : 0
  const thumbSize = measured || (horizontal ? thumbH.value.width : thumbV.value.height)
  const travel = (horizontal ? track.clientWidth : track.clientHeight) - thumbSize
  if (travel <= 0) return

  event.preventDefault()
  event.stopPropagation()

  const startPos = horizontal ? event.clientX : event.clientY
  let startScroll = horizontal ? el.scrollLeft : el.scrollTop

  if (grab === 'track') {
    // 点在轨道上：滑块中心对齐指针，先跳一下，再进入拖动
    const rect = track.getBoundingClientRect()
    const pos = startPos - (horizontal ? rect.left : rect.top)
    const thumbPos = Math.min(Math.max(pos - thumbSize / 2, 0), travel)
    startScroll = (thumbPos / travel) * range
    if (horizontal) el.scrollLeft = startScroll
    else el.scrollTop = startScroll
  }

  dragging.value = true
  dragState = { axis, startPos, startScroll, travel, range }

  // 指针捕获：拖出组件 / 拖出窗口也不丢事件
  host.setPointerCapture?.(event.pointerId)

  window.addEventListener('pointermove', onDragMove, { passive: false })
  window.addEventListener('pointerup', onDragUp)
  window.addEventListener('pointercancel', onDragUp)
}

const onThumbDown = (axis: Axis, event: PointerEvent) => startDrag(axis, event, 'thumb')
const onTrackDown = (axis: Axis, event: PointerEvent) => startDrag(axis, event, 'track')

/* ---- 按住内容拖动滚动 ----
 * 拖滑块只能拖那一条细缝，内容区按住左键直接拖更顺手（横向画廊尤其需要）。
 * 细节：
 * 1. 移动没超过阈值就当作点击，不去碰它，免得把内容里的点击 / 文本选择搞坏；
 * 2. 输入框、链接、按钮这些留给它们自己，不抢指针；
 * 3. 松手时浏览器还会补一个 click，吞掉它，避免拖完误触内容里的按钮。
 */
const NO_DRAG =
  'input, textarea, select, option, a[href], button, [contenteditable="true"], [data-cgx-no-drag]'

let viewDrag: {
  x: number
  y: number
  left: number
  top: number
  moved: boolean
  canX: boolean
  canY: boolean
} | null = null

/** 拖完松手要吞掉那一次 click */
let swallowClick = false

const onViewDown = (event: PointerEvent) => {
  // 正在拖滑块时不接管；只认主键，中键 / 右键留给浏览器
  if (!props.drag || dragState || event.button !== 0) return
  const el = viewRef.value
  if (!el) return
  const target = event.target as HTMLElement | null
  if (target?.closest?.(NO_DRAG)) return

  const canX = el.scrollWidth - el.clientWidth > 1
  const canY = el.scrollHeight - el.clientHeight > 1
  // 没有可滚动的方向就别拦指针
  if (!canX && !canY) return

  viewDrag = {
    x: event.clientX,
    y: event.clientY,
    left: el.scrollLeft,
    top: el.scrollTop,
    moved: false,
    canX,
    canY,
  }
  window.addEventListener('pointermove', onViewMove, { passive: false })
  window.addEventListener('pointerup', onViewUp)
  window.addEventListener('pointercancel', onViewUp)
}

const onViewMove = (event: PointerEvent) => {
  const el = viewRef.value
  if (!el || !viewDrag) return
  const dx = event.clientX - viewDrag.x
  const dy = event.clientY - viewDrag.y
  if (!viewDrag.moved) {
    if (Math.abs(dx) < props.dragThreshold && Math.abs(dy) < props.dragThreshold) return
    viewDrag.moved = true
    dragScrolling.value = true
  }
  // 拖的时候别顺手把文字选上
  event.preventDefault()
  // 手指往右拖 → 内容跟着往右 → scrollLeft 变小
  if (viewDrag.canX) el.scrollLeft = viewDrag.left - dx
  if (viewDrag.canY) el.scrollTop = viewDrag.top - dy
}

const onViewUp = () => {
  window.removeEventListener('pointermove', onViewMove)
  window.removeEventListener('pointerup', onViewUp)
  window.removeEventListener('pointercancel', onViewUp)
  if (viewDrag?.moved) {
    swallowClick = true
    // 兜底：万一没有 click 跟上来，下一轮就复位
    setTimeout(() => {
      swallowClick = false
    }, 0)
  }
  viewDrag = null
  dragScrolling.value = false
}

const onViewClickCapture = (event: MouseEvent) => {
  if (!swallowClick) return
  swallowClick = false
  event.preventDefault()
  event.stopPropagation()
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
  window.removeEventListener('pointermove', onViewMove)
  window.removeEventListener('pointerup', onViewUp)
  window.removeEventListener('pointercancel', onViewUp)
  if (hideTimer) clearTimeout(hideTimer)
  hideTimer = null
  window.removeEventListener('pointermove', onDragMove)
  window.removeEventListener('pointerup', onDragUp)
  window.removeEventListener('pointercancel', onDragUp)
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
    is('active', hovering.value || dragging.value || scrolling.value || dragScrolling.value || props.always),
    is('dragging', dragging.value),
    is('drag-scrolling', dragScrolling.value),
    is('drag', props.drag),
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
      @pointerdown="onViewDown"
      @click.capture="onViewClickCapture"
    >
      <slot />
    </div>

    <div
      v-if="overflowY"
      :class="e('track-y')"
      @pointerdown="onTrackDown('y', $event)"
    >
      <div
        :class="e('thumb-y')"
        :style="{ height: `${thumbV.height}px`, transform: `translateY(${thumbV.top}px)` }"
        @pointerdown="onThumbDown('y', $event)"
      />
    </div>

    <div
      v-if="overflowX"
      :class="e('track-x')"
      @pointerdown="onTrackDown('x', $event)"
    >
      <div
        :class="e('thumb-x')"
        :style="{ width: `${thumbH.width}px`, transform: `translateX(${thumbH.left}px)` }"
        @pointerdown="onThumbDown('x', $event)"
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
  pointer-events: none;
  /* 拖的时候别顺手选中页面文字 */
  user-select: none;
  -webkit-user-select: none;
}

/* 轨道只有 10px 宽，点起来费劲：命中区往外扩 4px，视觉不变 */
.cgx-scrollbar__track-y::before,
.cgx-scrollbar__track-x::before {
  content: '';
  position: absolute;
}

.cgx-scrollbar__track-y::before {
  top: 0;
  bottom: 0;
  left: -4px;
  right: -4px;
}

.cgx-scrollbar__track-x::before {
  left: 0;
  right: 0;
  top: -4px;
  bottom: -4px;
}

.cgx-scrollbar.cgx-is-active .cgx-scrollbar__track-y,
.cgx-scrollbar.cgx-is-active .cgx-scrollbar__track-x {
  opacity: 1;
  pointer-events: auto;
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
/* 可拖拽滚动：停在内容上给个抓手，按住时收紧，顺带禁掉选中 */
.cgx-scrollbar.cgx-is-drag .cgx-scrollbar__view {
  cursor: grab;
}

/* 内容里的输入框 / 链接 / 按钮保持自己的光标，别被抓手盖掉 */
.cgx-scrollbar.cgx-is-drag .cgx-scrollbar__view :is(input, textarea, [contenteditable='true']) {
  cursor: text;
}

.cgx-scrollbar.cgx-is-drag .cgx-scrollbar__view :is(a[href], button, select) {
  cursor: pointer;
}

.cgx-scrollbar.cgx-is-drag-scrolling .cgx-scrollbar__view {
  cursor: grabbing;
  user-select: none;
  -webkit-user-select: none;
}
</style>

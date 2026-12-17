<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { addUnit } from '../../utils'
import CgxIcon from '../icon/Icon.vue'
import { CAROUSEL_CONTEXT_KEY } from './context'

defineOptions({ name: 'CgxCarousel' })

const props = withDefaults(
  defineProps<{
    /** 当前项（v-model） */
    modelValue?: number
    /** 自动播放 */
    autoplay?: boolean
    /** 间隔（ms） */
    interval?: number
    /** 是否循环 */
    loop?: boolean
    /** 指示器 */
    indicator?: 'inside' | 'outside' | 'none'
    /** 切换箭头 */
    arrows?: 'always' | 'hover' | 'never'
    /** 纵向 */
    vertical?: boolean
    /** 高度 */
    height?: number | string
    /** 切换动效 */
    effect?: 'slide' | 'fade'
    /** 鼠标移入是否暂停 */
    pauseOnHover?: boolean
    /** 是否显示序号 */
    showCounter?: boolean
  }>(),
  {
    autoplay: true,
    interval: 4000,
    loop: true,
    indicator: 'inside',
    arrows: 'hover',
    effect: 'slide',
    pauseOnHover: true,
    showCounter: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', index: number): void
  (e: 'change', index: number, prevIndex: number): void
}>()

const { b, e, m, is, join } = useNamespace('carousel')
const { locale, t } = useLocale()

const active = ref(props.modelValue ?? 0)
const uids = ref<number[]>([])
const paused = ref(false)
const direction = ref<'next' | 'prev'>('next')
const dragging = ref(false)
const dragOffset = ref(0)
const viewportRef = ref<HTMLDivElement | null>(null)

const count = computed(() => uids.value.length)
const vertical = computed(() => !!props.vertical)

const register = (uid: number) => {
  uids.value.push(uid)
  return uids.value.length - 1
}
const unregister = (uid: number) => {
  const idx = uids.value.indexOf(uid)
  if (idx > -1) uids.value.splice(idx, 1)
}

provide(CAROUSEL_CONTEXT_KEY, {
  active,
  register,
  unregister,
  vertical,
  count,
})

const goTo = (index: number, opts: { silent?: boolean } = {}) => {
  if (!count.value) return
  let next = index
  if (props.loop) next = ((index % count.value) + count.value) % count.value
  else next = Math.min(Math.max(0, index), count.value - 1)
  if (next === active.value) return
  const prev = active.value
  direction.value = next > prev ? 'next' : 'prev'
  active.value = next
  if (!opts.silent) {
    emit('update:modelValue', next)
    emit('change', next, prev)
  }
}

const next = () => goTo(active.value + 1)
const prev = () => goTo(active.value - 1)

const canPrev = computed(() => props.loop || active.value > 0)
const canNext = computed(() => props.loop || active.value < count.value - 1)

let timer: ReturnType<typeof setInterval> | null = null

const stopTimer = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

const startTimer = () => {
  stopTimer()
  if (!props.autoplay || count.value <= 1 || paused.value || dragging.value) return
  timer = setInterval(() => {
    if (props.loop) next()
    else goTo(active.value >= count.value - 1 ? 0 : active.value + 1)
  }, props.interval)
}

watch([() => props.autoplay, () => props.interval, count, paused, dragging], startTimer)
watch(
  () => props.modelValue,
  (v) => {
    if (v !== undefined && v !== active.value) goTo(v, { silent: true })
  },
)

onMounted(startTimer)
onBeforeUnmount(() => {
  stopTimer()
  removeDragListeners()
})

const onEnter = () => {
  if (props.pauseOnHover) paused.value = true
}
const onLeave = () => {
  if (props.pauseOnHover) paused.value = false
}

const classes = computed(() =>
  join(
    b(),
    m(props.effect),
    is('vertical', props.vertical),
    is('arrows-always', props.arrows === 'always'),
    is('dragging', dragging.value),
    is('draggable', count.value > 1),
    // 指示器放到外面时，根节点要改成纵向布局
    is('indicator-outside', props.indicator === 'outside'),
  ),
)

/* ---------------- 拖拽 / 滑动切换 ---------------- */

let drag: { pointerId: number; x: number; y: number } | null = null
/** 这一次按下之后是否真的拖动过（用来抑制误触发的点击） */
let dragged = false

const trackStyle = computed(() => {
  if (props.effect !== 'slide') return {}
  const shift = `calc(${-active.value * 100}% + ${dragOffset.value}px)`
  return {
    transform: vertical.value ? `translate3d(0, ${shift}, 0)` : `translate3d(${shift}, 0, 0)`,
  }
})

const removeDragListeners = () => {
  if (typeof window === 'undefined') return
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
}

function onPointerMove(event: PointerEvent) {
  if (!drag || event.pointerId !== drag.pointerId) return
  const delta = vertical.value
    ? event.clientY - drag.y
    : event.clientX - drag.x
  if (!dragged && Math.abs(delta) > 6) dragged = true
  if (!dragged) return
  // 已经在头 / 尾还往外拖，给点阻尼，手感上知道到头了
  const atEdge = (delta > 0 && !canPrev.value) || (delta < 0 && !canNext.value)
  dragOffset.value = atEdge ? delta * 0.28 : delta
}

function onPointerUp(event: PointerEvent) {
  if (!drag || event.pointerId !== drag.pointerId) return
  const delta = dragOffset.value
  const size = vertical.value
    ? viewportRef.value?.clientHeight ?? 0
    : viewportRef.value?.clientWidth ?? 0
  const threshold = Math.max(24, Math.min(80, size * 0.12))
  if (dragged && Math.abs(delta) > threshold) {
    if (delta < 0) next()
    else prev()
  }
  dragOffset.value = 0
  dragging.value = false
  drag = null
  removeDragListeners()
}

const onPointerDown = (event: PointerEvent) => {
  if (count.value <= 1) return
  if (event.pointerType === 'mouse' && event.button !== 0) return
  const target = event.target as HTMLElement | null
  // 箭头 / 指示器自己有点击行为，不参与拖动
  if (target?.closest?.('.cgx-carousel__arrow, .cgx-carousel__indicators')) return
  drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY }
  dragged = false
  dragging.value = true
  if (typeof window === 'undefined') return
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
}

/** 拖动结束时浏览器还会补一个 click，别让里面的链接跟着跳走 */
const onClickCapture = (event: MouseEvent) => {
  if (!dragged) return
  dragged = false
  event.preventDefault()
  event.stopPropagation()
}

const onKeydown = (event: KeyboardEvent) => {
  if (count.value <= 1) return
  const key = event.key
  const prevKey = vertical.value ? 'ArrowUp' : 'ArrowLeft'
  const nextKey = vertical.value ? 'ArrowDown' : 'ArrowRight'
  if (key === prevKey) prev()
  else if (key === nextKey) next()
  else if (key === 'Home') goTo(0)
  else if (key === 'End') goTo(count.value - 1)
  else return
  event.preventDefault()
}

/**
 * 指示器在图片内时，高度直接给根节点；
 * 放到外面时，高度给视口，指示器另占一行 —— 根节点自然撑高。
 */
const rootStyle = computed(() =>
  props.indicator === 'outside' ? {} : { height: addUnit(props.height) },
)

const viewportStyle = computed(() =>
  props.indicator === 'outside' ? { height: addUnit(props.height) } : {},
)

defineExpose({ next, prev, goTo, active })
</script>

<template>
  <div
    :class="classes"
    :style="rootStyle"
    role="region"
    aria-roledescription="carousel"
    :aria-label="locale.carouselLabel"
    tabindex="0"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
    @keydown="onKeydown"
    @click.capture="onClickCapture"
  >
    <div
      ref="viewportRef"
      :class="e('viewport')"
      :style="viewportStyle"
      @pointerdown="onPointerDown"
    >
      <div :class="join(e('track'), is('dragging', dragging))" :style="trackStyle">
        <slot />
      </div>
    </div>

    <button
      v-if="arrows !== 'never' && count > 1"
      type="button"
      :class="join(e('arrow'), e('arrow--prev'))"
      :disabled="!canPrev"
      :aria-label="locale.carouselPrev"
      @click.stop="prev"
    >
      <CgxIcon :name="vertical ? 'chevron-up' : 'chevron-left'" :size="18" :stroke-width="1.8" />
    </button>

    <button
      v-if="arrows !== 'never' && count > 1"
      type="button"
      :class="join(e('arrow'), e('arrow--next'))"
      :disabled="!canNext"
      :aria-label="locale.carouselNext"
      @click.stop="next"
    >
      <CgxIcon :name="vertical ? 'chevron-down' : 'chevron-right'" :size="18" :stroke-width="1.8" />
    </button>

    <div
      v-if="indicator !== 'none' && count > 1"
      :class="join(e('indicators'), m(`indicator-${indicator}`), is('vertical', vertical))"
      role="tablist"
    >
      <button
        v-for="i in count"
        :key="i"
        type="button"
        :class="join(e('dot'), { 'cgx-is-active': i - 1 === active })"
        role="tab"
        :aria-selected="i - 1 === active"
        :aria-label="t(locale.carouselSlide, { index: i })"
        @click.stop="goTo(i - 1)"
      />
    </div>

    <div v-if="showCounter && count" :class="e('counter')">
      {{ active + 1 }} / {{ count }}
    </div>
  </div>
</template>

<style>
.cgx-carousel {
  position: relative;
  width: 100%;
  border-radius: var(--cgx-radius-lg);
  overflow: hidden;
  background: var(--cgx-color-surface-2);
}

.cgx-carousel__viewport {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  /* 横向轮播自己接管横向手势，竖向留给页面滚动 */
  touch-action: pan-y;
}

.cgx-carousel.cgx-is-vertical .cgx-carousel__viewport {
  touch-action: pan-x;
}

.cgx-carousel.cgx-is-draggable .cgx-carousel__viewport {
  cursor: grab;
}

.cgx-carousel.cgx-is-dragging .cgx-carousel__viewport {
  cursor: grabbing;
}

.cgx-carousel.cgx-is-dragging {
  user-select: none;
}

.cgx-carousel:focus-visible {
  outline: 2px solid var(--cgx-color-primary);
  outline-offset: 2px;
}

.cgx-carousel__track {
  display: flex;
  width: 100%;
  height: 100%;
  transition: transform var(--cgx-duration-slow) var(--cgx-ease-out);
  will-change: transform;
}

/* 拖动过程中跟手，不要过渡动画 */
.cgx-carousel__track.cgx-is-dragging {
  transition: none;
}

.cgx-carousel.cgx-is-vertical .cgx-carousel__track {
  flex-direction: column;
}

/* 淡入模式：子项叠在一起 */
.cgx-carousel--fade .cgx-carousel__track {
  position: relative;
  display: block;
}

.cgx-carousel--fade .cgx-carousel-item {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity var(--cgx-duration-slow) var(--cgx-ease);
  pointer-events: none;
}

.cgx-carousel--fade .cgx-carousel-item.cgx-is-active {
  opacity: 1;
  pointer-events: auto;
}

/* 箭头 */
.cgx-carousel__arrow {
  position: absolute;
  top: 50%;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  color: var(--cgx-color-text);
  background: color-mix(in srgb, var(--cgx-color-surface) 82%, transparent);
  border: 1px solid var(--cgx-color-border);
  border-radius: 50%;
  box-shadow: var(--cgx-shadow-sm);
  cursor: pointer;
  opacity: 0;
  backdrop-filter: blur(4px);
  transition: opacity var(--cgx-duration) var(--cgx-ease),
    background-color var(--cgx-duration-fast) var(--cgx-ease),
    transform var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-carousel.cgx-is-arrows-always .cgx-carousel__arrow {
  opacity: 1;
}

.cgx-carousel:hover .cgx-carousel__arrow {
  opacity: 1;
}

.cgx-carousel__arrow:hover:not(:disabled) {
  background: var(--cgx-color-surface);
  transform: scale(1.06);
}

.cgx-carousel__arrow:disabled {
  opacity: 0.32;
  cursor: not-allowed;
}

.cgx-carousel__arrow--prev {
  left: 12px;
  transform: translateY(-50%);
}

.cgx-carousel__arrow--next {
  right: 12px;
  transform: translateY(-50%);
}

.cgx-carousel__arrow--prev:hover:not(:disabled) {
  transform: translateY(-50%) scale(1.06);
}

.cgx-carousel__arrow--next:hover:not(:disabled) {
  transform: translateY(-50%) scale(1.06);
}

.cgx-carousel.cgx-is-vertical .cgx-carousel__arrow {
  top: auto;
  left: 50%;
  transform: translateX(-50%);
}

.cgx-carousel.cgx-is-vertical .cgx-carousel__arrow--prev {
  top: 12px;
}

.cgx-carousel.cgx-is-vertical .cgx-carousel__arrow--next {
  bottom: 12px;
}

/* 指示器 */
.cgx-carousel__indicators {
  position: absolute;
  left: 50%;
  bottom: 14px;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 6px 10px;
  background: color-mix(in srgb, var(--cgx-color-text) 22%, transparent);
  border-radius: var(--cgx-radius-full);
  backdrop-filter: blur(6px);
  transform: translateX(-50%);
}

.cgx-carousel__indicators.cgx-is-vertical {
  left: auto;
  right: 14px;
  bottom: auto;
  top: 50%;
  flex-direction: column;
  transform: translateY(-50%);
}

/* 指示器放到外面：独立占一行，不压内容 */
.cgx-carousel.cgx-is-indicator-outside {
  display: flex;
  flex-direction: column;
  background: transparent;
  /* 指示器那一行占的高度 = 点高 7 + 上下外边距 10 / 2，箭头据此在图片区域居中 */
  --cgx-carousel-indicator-row: calc(7px + 10px + 2px);
}

/* 根节点多出指示器那一行，箭头要往上让一半才对着图片中心 */
.cgx-carousel.cgx-is-indicator-outside .cgx-carousel__arrow {
  top: calc(50% - var(--cgx-carousel-indicator-row) / 2);
}

.cgx-carousel.cgx-is-indicator-outside .cgx-carousel__viewport {
  flex: none;
}

.cgx-carousel__indicators.cgx-carousel--indicator-outside {
  position: static;
  left: auto;
  right: auto;
  top: auto;
  bottom: auto;
  align-self: center;
  margin: 10px 0 2px;
  padding: 0;
  background: transparent;
  backdrop-filter: none;
  transform: none;
}

/* 外面没有图片垫底，点要用主题色，不然白点在浅色页面上看不见 */
.cgx-carousel__indicators.cgx-carousel--indicator-outside .cgx-carousel__dot {
  background: var(--cgx-color-border-strong);
}

.cgx-carousel__indicators.cgx-carousel--indicator-outside .cgx-carousel__dot.cgx-is-active {
  background: var(--cgx-color-primary);
}

.cgx-carousel__dot {
  width: 7px;
  height: 7px;
  padding: 0;
  background: color-mix(in srgb, var(--cgx-color-surface) 70%, transparent);
  border: 0;
  border-radius: var(--cgx-radius-full);
  cursor: pointer;
  transition: width var(--cgx-duration) var(--cgx-ease-out),
    background-color var(--cgx-duration) var(--cgx-ease);
}

.cgx-carousel__dot.cgx-is-active {
  width: 20px;
  background: var(--cgx-color-surface);
}

.cgx-carousel__indicators.cgx-is-vertical .cgx-carousel__dot.cgx-is-active {
  width: 7px;
  height: 20px;
}

.cgx-carousel__counter {
  position: absolute;
  right: 14px;
  bottom: 14px;
  z-index: 2;
  padding: 3px 9px;
  font-family: var(--cgx-font-mono);
  font-size: var(--cgx-font-size-xs);
  color: var(--cgx-color-text-inverse);
  background: color-mix(in srgb, var(--cgx-color-text) 40%, transparent);
  border-radius: var(--cgx-radius-full);
  backdrop-filter: blur(4px);
}
</style>

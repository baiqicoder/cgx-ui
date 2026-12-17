<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { useScrollLock, useEscapeKey } from '../../composables/use-overlay'
import { rafThrottle } from '../../utils'
import CgxIcon from '../icon/Icon.vue'
import type { TourStep } from './types'

defineOptions({ name: 'CgxTour' })

const props = withDefaults(
  defineProps<{
    /** 是否显示（v-model） */
    modelValue?: boolean
    steps: TourStep[]
    /** 起始步骤 */
    startIndex?: number
    /** 高亮区四周留白 */
    padding?: number
    /** 高亮区圆角 */
    spotlightRadius?: number
    /** 卡片与高亮区距离 */
    offset?: number
    closable?: boolean
    /** 遮罩透明度（0-1） */
    maskOpacity?: number
    prevText?: string
    nextText?: string
    finishText?: string
    /** 点击遮罩是否关闭 */
    maskClosable?: boolean
    /** 键盘 Esc 关闭 */
    escClosable?: boolean
    /** 步骤切换时自动把目标元素滚进视口 */
    scrollIntoView?: boolean
    /** 打开时锁定页面滚动（默认不锁，否则页面上的目标滚不进视口） */
    lockScroll?: boolean
  }>(),
  {
    modelValue: false,
    startIndex: 0,
    padding: 6,
    spotlightRadius: 8,
    offset: 12,
    closable: true,
    maskOpacity: 0.62,
    prevText: undefined,
    nextText: undefined,
    finishText: undefined,
    maskClosable: false,
    escClosable: true,
    scrollIntoView: true,
    lockScroll: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'change', index: number, step: TourStep): void
  (e: 'finish'): void
  (e: 'close'): void
}>()

const { b, e, is, join } = useNamespace('tour')
const { locale } = useLocale()
/** 按钮文案没传时用文案包里的 */
const prevText = computed(() => props.prevText ?? locale.value.prev)
const nextText = computed(() => props.nextText ?? locale.value.next)
const finishText = computed(() => props.finishText ?? locale.value.finish)

const index = ref(props.startIndex)
const spot = ref<{ top: number; left: number; width: number; height: number } | null>(null)
const cardRef = ref<HTMLElement | null>(null)
const cardPos = ref({ top: 0, left: 0 })
const ready = ref(false)

const open = computed(() => !!props.modelValue)
const current = computed<TourStep | null>(() => props.steps[index.value] ?? null)
const isLast = computed(() => index.value >= props.steps.length - 1)
const isFirst = computed(() => index.value <= 0)

useScrollLock(computed(() => open.value && props.lockScroll))
useEscapeKey(() => {
  if (props.escClosable) close()
}, open)

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * 把当前步骤的目标元素滚进视口。
 * 已经完整可见时不动，避免「点下一步页面突然一跳」。
 */
const scrollTargetIntoView = () => {
  if (!props.scrollIntoView || typeof document === 'undefined') return
  const step = current.value
  if (!step?.target) return
  const el = document.querySelector(step.target)
  if (!el) return
  const rect = el.getBoundingClientRect()
  const vw = window.innerWidth || document.documentElement.clientWidth
  const vh = window.innerHeight || document.documentElement.clientHeight
  const pad = props.padding + props.offset + 24
  const visible =
    rect.top >= pad && rect.bottom <= vh - pad && rect.left >= 0 && rect.right <= vw
  if (visible) return
  el.scrollIntoView({
    block: 'center',
    inline: 'nearest',
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  })
}

/** 把焦点交给卡片，方便键盘操作（Tab 到按钮 / Esc 关闭） */
const focusCard = () => {
  cardRef.value?.focus?.({ preventScroll: true })
}

/** 计算高亮框 */
const measureSpot = () => {
  const step = current.value
  if (!step) {
    spot.value = null
    return
  }
  if (!step.target || typeof document === 'undefined') {
    spot.value = null
    return
  }
  const el = document.querySelector(step.target)
  if (!el) {
    spot.value = null
    return
  }
  const rect = el.getBoundingClientRect()
  spot.value = {
    top: rect.top - props.padding,
    left: rect.left - props.padding,
    width: rect.width + props.padding * 2,
    height: rect.height + props.padding * 2,
  }
}

/** 计算卡片位置：空间不够自动翻转 */
const measureCard = () => {
  const card = cardRef.value
  const step = current.value
  if (!card || !step) return

  const cardRect = card.getBoundingClientRect()
  const vw = window.innerWidth
  const vh = window.innerHeight
  const margin = 10

  if (!spot.value) {
    // 居中
    cardPos.value = {
      top: Math.max(margin, vh / 2 - cardRect.height / 2),
      left: Math.max(margin, vw / 2 - cardRect.width / 2),
    }
    ready.value = true
    return
  }

  const s = spot.value
  let placement = step.placement ?? 'bottom'

  if (placement === 'bottom' && s.top + s.height + props.offset + cardRect.height > vh) {
    if (s.top - props.offset - cardRect.height > 0) placement = 'top'
  } else if (placement === 'top' && s.top - props.offset - cardRect.height < 0) {
    if (s.top + s.height + props.offset + cardRect.height < vh) placement = 'bottom'
  } else if (placement === 'right' && s.left + s.width + props.offset + cardRect.width > vw) {
    if (s.left - props.offset - cardRect.width > 0) placement = 'left'
  } else if (placement === 'left' && s.left - props.offset - cardRect.width < 0) {
    if (s.left + s.width + props.offset + cardRect.width < vw) placement = 'right'
  }

  let top = 0
  let left = 0

  if (placement === 'bottom') {
    top = s.top + s.height + props.offset
    left = s.left + s.width / 2 - cardRect.width / 2
  } else if (placement === 'top') {
    top = s.top - props.offset - cardRect.height
    left = s.left + s.width / 2 - cardRect.width / 2
  } else if (placement === 'right') {
    top = s.top + s.height / 2 - cardRect.height / 2
    left = s.left + s.width + props.offset
  } else {
    top = s.top + s.height / 2 - cardRect.height / 2
    left = s.left - props.offset - cardRect.width
  }

  cardPos.value = {
    top: Math.min(Math.max(margin, top), vh - cardRect.height - margin),
    left: Math.min(Math.max(margin, left), vw - cardRect.width - margin),
  }
  ready.value = true
}

const update = () => {
  measureSpot()
  nextTick(measureCard)
}

const onWinEvent = rafThrottle(update)

watch(
  () => [props.modelValue, index.value],
  async (v) => {
    if (!v[0]) {
      ready.value = false
      return
    }
    ready.value = false
    await nextTick()
    scrollTargetIntoView()
    update()
    focusCard()
  },
  { immediate: true },
)

watch(open, (on) => {
  if (typeof window === 'undefined') return
  if (on) {
    window.addEventListener('scroll', onWinEvent, { passive: true, capture: true })
    window.addEventListener('resize', onWinEvent, { passive: true })
    emit('change', index.value, props.steps[index.value])
  } else {
    window.removeEventListener('scroll', onWinEvent, { capture: true })
    window.removeEventListener('resize', onWinEvent)
  }
})

onBeforeUnmount(() => {
  if (typeof window === 'undefined') return
  window.removeEventListener('scroll', onWinEvent, { capture: true })
  window.removeEventListener('resize', onWinEvent)
})

const go = (next: number) => {
  if (next < 0 || next >= props.steps.length) return
  index.value = next
  emit('change', next, props.steps[next])
}

const nextStep = () => {
  if (isLast.value) finish()
  else go(index.value + 1)
}

const prevStep = () => {
  if (!isFirst.value) go(index.value - 1)
}

const finish = () => {
  emit('update:modelValue', false)
  emit('finish')
}

const close = () => {
  emit('update:modelValue', false)
  emit('close')
}

const onMaskClick = () => {
  if (props.maskClosable) close()
}

const spotlightStyle = computed(() =>
  spot.value
    ? {
        top: `${spot.value.top}px`,
        left: `${spot.value.left}px`,
        width: `${spot.value.width}px`,
        height: `${spot.value.height}px`,
        borderRadius: `${props.spotlightRadius}px`,
      }
    : {},
)

const cardStyle = computed(() => ({
  top: `${cardPos.value.top}px`,
  left: `${cardPos.value.left}px`,
  width: current.value?.width ? `${current.value.width}px` : '300px',
}))

const maskStyle = computed(() => ({
  // 有聚光灯时，遮罩本身透明 —— 变暗效果由聚光灯的超大 box-shadow 提供，
  // 否则两层叠在一起会黑得看不见东西
  background: spot.value ? 'transparent' : `rgba(10, 8, 6, ${props.maskOpacity})`,
}))

const classes = computed(() => join(b(), is('ready', ready.value)))
</script>

<template>
  <Teleport to="body">
    <transition name="cgx-fade">
      <div v-if="open" :class="b('mask')" :style="maskStyle" @click="onMaskClick" />
    </transition>

    <transition name="cgx-fade">
      <div v-if="open && spot" :class="e('spotlight')" :style="spotlightStyle" aria-hidden="true" />
    </transition>

    <transition name="cgx-zoom">
      <div v-if="open && current" :class="classes">
        <div
          ref="cardRef"
          :class="e('card')"
          :style="cardStyle"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          :aria-label="current.title"
        >
          <header :class="e('header')">
            <span :class="e('badge')">{{ index + 1 }} / {{ steps.length }}</span>
            <h3 :class="e('title')">{{ current.title }}</h3>
            <button
              v-if="closable"
              type="button"
              :class="e('close')"
              :aria-label="locale.tourClose"
              @click="close"
            >
              <CgxIcon name="close" :size="14" :stroke-width="1.8" />
            </button>
          </header>

          <div v-if="current.description || $slots.default" :class="e('body')">
            <slot :step="current" :index="index">{{ current.description }}</slot>
          </div>

          <footer :class="e('footer')">
            <div :class="e('dots')" aria-hidden="true">
              <span
                v-for="(s, i) in steps"
                :key="i"
                :class="join(e('dot'), is('active', i === index))"
              />
            </div>
            <div :class="e('actions')">
              <button
                v-if="!isFirst"
                type="button"
                :class="e('btn')"
                @click="prevStep"
              >
                {{ prevText }}
              </button>
              <button
                type="button"
                :class="join(e('btn'), e('btn--primary'))"
                @click="nextStep"
              >
                {{ isLast ? finishText : nextText }}
              </button>
            </div>
          </footer>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<style>
.cgx-tour__mask {
  position: fixed;
  inset: 0;
  z-index: var(--cgx-z-message);
}

.cgx-tour__spotlight {
  position: fixed;
  z-index: calc(var(--cgx-z-message) + 1);
  border-radius: var(--cgx-radius-md);
  box-shadow: 0 0 0 9999px rgba(10, 8, 6, 0.62);
  pointer-events: none;
  transition: top var(--cgx-duration) var(--cgx-ease),
    left var(--cgx-duration) var(--cgx-ease),
    width var(--cgx-duration) var(--cgx-ease),
    height var(--cgx-duration) var(--cgx-ease);
}

.cgx-tour {
  position: fixed;
  inset: 0;
  z-index: calc(var(--cgx-z-message) + 2);
  pointer-events: none;
  opacity: 0;
}

.cgx-tour.cgx-is-ready {
  opacity: 1;
}

.cgx-tour__card {
  position: fixed;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  font-family: var(--cgx-font-body);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-lg);
  box-shadow: var(--cgx-shadow-lg);
  pointer-events: auto;
  transition: top var(--cgx-duration) var(--cgx-ease), left var(--cgx-duration) var(--cgx-ease);
}

.cgx-tour__header {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.cgx-tour__badge {
  flex: none;
  padding: 1px 7px;
  font-family: var(--cgx-font-mono);
  font-size: 10px;
  color: var(--cgx-color-primary);
  background: var(--cgx-color-primary-soft);
  border-radius: var(--cgx-radius-full);
  font-variant-numeric: tabular-nums;
}

.cgx-tour__title {
  flex: 1;
  min-width: 0;
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-md);
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--cgx-color-text);
}

.cgx-tour__close {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 0;
  border-radius: var(--cgx-radius-sm);
  cursor: pointer;
}

.cgx-tour__close:hover {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-hover);
}

.cgx-tour__body {
  font-size: var(--cgx-font-size-sm);
  line-height: var(--cgx-line-height);
  color: var(--cgx-color-text-2);
}

.cgx-tour__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.cgx-tour__dots {
  display: flex;
  align-items: center;
  gap: 4px;
}

.cgx-tour__dot {
  width: 5px;
  height: 5px;
  background: var(--cgx-color-border-strong);
  border-radius: 50%;
  transition: width var(--cgx-duration) var(--cgx-ease-out),
    background-color var(--cgx-duration) var(--cgx-ease);
}

.cgx-tour__dot.cgx-is-active {
  width: 14px;
  background: var(--cgx-color-primary);
  border-radius: var(--cgx-radius-full);
}

.cgx-tour__actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.cgx-tour__btn {
  height: 28px;
  padding: 0 12px;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-xs);
  letter-spacing: 0.04em;
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-full);
  cursor: pointer;
  transition: background-color var(--cgx-duration-fast) var(--cgx-ease),
    color var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-tour__btn:hover {
  color: var(--cgx-color-text);
  background: var(--cgx-color-surface-hover);
}

.cgx-tour__btn--primary {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary);
}

.cgx-tour__btn--primary:hover {
  color: var(--cgx-color-text-inverse);
  background: var(--cgx-color-primary-hover);
}
</style>

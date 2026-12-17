<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { rafThrottle } from '../../utils'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxBacktop' })

const props = withDefaults(
  defineProps<{
    /** 滚动多少像素后出现 */
    visibilityHeight?: number
    /** 距右 / 下距离 */
    right?: number
    bottom?: number
    /** 滚动动画时长（ms），0 为瞬时 */
    duration?: number
    /** 滚动容器选择器，默认 window */
    target?: string
    /** 显示进度环 */
    showProgress?: boolean
  }>(),
  { visibilityHeight: 240, right: 32, bottom: 40, duration: 420, showProgress: true },
)

const { b, e, is, join } = useNamespace('backtop')
const { locale } = useLocale()

const visible = ref(false)
const progress = ref(0)

const getTarget = (): HTMLElement | Window => {
  if (props.target) {
    const el = document.querySelector(props.target)
    if (el) return el as HTMLElement
  }
  return window
}

const readScroll = () => {
  const target = getTarget()
  if (target === window) {
    const doc = document.documentElement
    return {
      top: window.scrollY || doc.scrollTop,
      max: Math.max(doc.scrollHeight - window.innerHeight, 1),
    }
  }
  const el = target as HTMLElement
  return { top: el.scrollTop, max: Math.max(el.scrollHeight - el.clientHeight, 1) }
}

const update = () => {
  const { top, max } = readScroll()
  visible.value = top >= props.visibilityHeight
  progress.value = Math.min(top / max, 1)
}

const onScroll = rafThrottle(update)

const scrollToTop = () => {
  const target = getTarget()
  const { top } = readScroll()
  if (props.duration <= 0) {
    if (target === window) window.scrollTo(0, 0)
    else (target as HTMLElement).scrollTop = 0
    return
  }

  const start = performance.now()
  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
  const step = (now: number) => {
    const t = Math.min((now - start) / props.duration, 1)
    const y = top * (1 - easeOutCubic(t))
    if (target === window) window.scrollTo(0, y)
    else (target as HTMLElement).scrollTop = y
    if (t < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

onMounted(() => {
  update()
  getTarget().addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  getTarget().removeEventListener('scroll', onScroll)
})

const style = computed(() => ({
  right: `${props.right}px`,
  bottom: `${props.bottom}px`,
}))

const circumference = 2 * Math.PI * 18

const classes = computed(() => join(b(), is('visible', visible.value)))
</script>

<template>
  <transition name="cgx-fade">
    <button
      v-if="visible"
      type="button"
      :class="classes"
      :style="style"
      :aria-label="locale.backTop"
      @click="scrollToTop"
    >
      <svg v-if="showProgress" :class="e('ring')" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="2" opacity="0.16" />
        <circle
          cx="20"
          cy="20"
          r="18"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="circumference * (1 - progress)"
          transform="rotate(-90 20 20)"
        />
      </svg>
      <CgxIcon name="chevron-up" :size="16" :stroke-width="2" />
    </button>
  </transition>
</template>

<style>
.cgx-backtop {
  position: fixed;
  z-index: 900;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  padding: 0;
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  border-radius: 50%;
  box-shadow: var(--cgx-shadow-md);
  cursor: pointer;
  transition: color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease),
    transform var(--cgx-duration-fast) var(--cgx-ease);
}

.cgx-backtop:hover {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary-border);
  transform: translateY(-2px);
}

.cgx-backtop:focus-visible {
  outline: none;
  box-shadow: 0 0 0 var(--cgx-focus-ring-width) var(--cgx-color-primary-soft);
}

.cgx-backtop__ring {
  position: absolute;
  inset: -1px;
  width: calc(100% + 2px);
  height: calc(100% + 2px);
  color: var(--cgx-color-primary);
  pointer-events: none;
}
</style>

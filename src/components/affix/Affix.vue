<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { rafThrottle } from '../../utils'

defineOptions({ name: 'CgxAffix' })

const props = withDefaults(
  defineProps<{
    /** 距离视口顶部多少时固定 */
    offsetTop?: number
    /** 距离视口底部多少时固定 */
    offsetBottom?: number
    /** 监听滚动的容器选择器，默认 window */
    target?: string
    /** 层级 */
    zIndex?: number
  }>(),
  { zIndex: 100 },
)

const emit = defineEmits<{ (e: 'change', fixed: boolean): void }>()

const { b, is, join } = useNamespace('affix')

const rootRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)

const state = reactive({
  fixed: false,
  /** 占位高度，固定时撑住原位置避免跳动 */
  height: 0,
  top: 0,
  left: 0,
  width: 0,
})

const getScrollTarget = (): HTMLElement | Window => {
  if (props.target) {
    const el = document.querySelector(props.target)
    if (el) return el as HTMLElement
  }
  return window
}

const update = () => {
  const root = rootRef.value
  const content = contentRef.value
  if (!root || !content) return

  const rootRect = root.getBoundingClientRect()
  state.height = rootRect.height
  state.width = rootRect.width

  const scrollTarget = getScrollTarget()
  const isWindow = scrollTarget === window
  const viewportTop = isWindow
    ? 0
    : (scrollTarget as HTMLElement).getBoundingClientRect().top
  const viewportBottom = isWindow
    ? window.innerHeight
    : (scrollTarget as HTMLElement).getBoundingClientRect().bottom

  let nextFixed = false
  let nextTop = 0

  if (props.offsetTop !== undefined) {
    const limit = viewportTop + props.offsetTop
    if (rootRect.top <= limit) {
      nextFixed = true
      nextTop = limit
    }
  }

  if (props.offsetBottom !== undefined) {
    const limit = viewportBottom - props.offsetBottom - rootRect.height
    if (rootRect.top >= limit) {
      nextFixed = true
      nextTop = limit
    }
  }

  if (nextFixed !== state.fixed) {
    state.fixed = nextFixed
    emit('change', nextFixed)
  }

  if (nextFixed) {
    state.top = nextTop
    // 固定后以占位元素定位，避免 fixed 元素宽度塌陷
    const placeholderRect = root.getBoundingClientRect()
    state.left = placeholderRect.left
  }
}

const onScroll = rafThrottle(update)

let observer: ResizeObserver | null = null

onMounted(() => {
  update()
  const target = getScrollTarget()
  target.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  if (typeof ResizeObserver !== 'undefined' && contentRef.value) {
    observer = new ResizeObserver(onScroll)
    observer.observe(contentRef.value)
  }
})

onBeforeUnmount(() => {
  const target = getScrollTarget()
  target.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  observer?.disconnect()
  observer = null
})

const contentStyle = computed(() =>
  state.fixed
    ? {
        position: 'fixed' as const,
        top: `${state.top}px`,
        left: `${state.left}px`,
        width: `${state.width}px`,
        zIndex: props.zIndex,
      }
    : {},
)

const placeholderStyle = computed(() =>
  state.fixed ? { height: `${state.height}px` } : {},
)

const classes = computed(() => join(b(), is('fixed', state.fixed)))

defineExpose({ update })
</script>

<template>
  <div ref="rootRef" :class="classes">
    <div :style="placeholderStyle">
      <div ref="contentRef" :class="b('content')" :style="contentStyle">
        <slot />
      </div>
    </div>
  </div>
</template>

<style>
.cgx-affix {
  position: relative;
}

.cgx-affix__content {
  will-change: transform;
}
</style>

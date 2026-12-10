<script setup lang="ts">
/**
 * 弹幕
 *
 * 实现方式：每条轨道是一条「首尾相接的整排」在匀速平移，而不是每条弹幕各自计时。
 * 这样同一轨道内的间距由 DOM 排版固定住，无论跑多少轮都不会叠在一起。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import CgxIcon from '../icon/Icon.vue'
import type { BarrageItem, BarrageSource } from './types'

defineOptions({ name: 'CgxBarrage' })

const props = withDefaults(
  defineProps<{
    /** 弹幕内容：字符串或 { text, color, icon, speed } */
    items?: BarrageSource[]
    /** 轨道数，窄屏会自动减到 1 ~ 2 */
    lanes?: number
    /** 滚动速度 px/s（同一轨道内取各项 speed 的平均值） */
    speed?: number
    /** 固定每条弹幕走完一轮的时长（秒），设置后忽略 speed */
    duration?: number
    /** 容器高度 */
    height?: number | string
    /** 内容太少时重复几轮铺满轨道（至少 1） */
    rounds?: number
    pauseOnHover?: boolean
    /** 是否无限循环 */
    loop?: boolean
    /** 多色彩模式：每条弹幕按顺序从 colors 里取色，不写 colors 就用主题色轮换 */
    colorful?: boolean
    /** 多色彩模式的调色板，写 CSS 变量也行（如 var(--cgx-color-primary)） */
    colors?: string[]
    /** 两侧渐隐 */
    mask?: boolean
    bordered?: boolean
    size?: 'sm' | 'md'
  }>(),
  {
    items: () => [],
    lanes: 3,
    speed: 58,
    height: 132,
    rounds: 2,
    pauseOnHover: false,
    loop: true,
    colorful: false,
    colors: () => [],
    mask: true,
    bordered: false,
    size: 'md',
  },
)

const emit = defineEmits<{
  (e: 'item-click', item: BarrageSource, index: number): void
}>()

const { b, e, m, is, join } = useNamespace('barrage')

const viewport = ref<HTMLElement | null>(null)
const width = ref(0)
const reduced = ref(false)
/** 每条轨道「一份内容」的实测宽度，量到了就用它算速度 */
const copyWidths = ref<Record<number, number>>({})
const copyEls = new Map<number, HTMLElement>()
const refSetters = new Map<string, (el: unknown) => void>()
let ro: ResizeObserver | null = null
let motionQuery: MediaQueryList | null = null

const list = computed(() =>
  props.items.filter((it) => (typeof it === 'string' ? !!it.trim() : !!it?.text)),
)

const fontPx = computed(() => (props.size === 'sm' ? 12 : 14))
const padX = computed(() => (props.size === 'sm' ? 10 : 13))
/** 同一条轨道里两条弹幕之间的空隙 */
const itemGap = computed(() => (props.size === 'sm' ? 20 : 26))

/** 多色彩模式的默认调色板：跟着主题走，换主题颜色也跟着换 */
const DEFAULT_COLORS = [
  'var(--cgx-color-primary)',
  'var(--cgx-color-success)',
  'var(--cgx-color-warning)',
  'var(--cgx-color-info)',
  'var(--cgx-color-accent)',
  'var(--cgx-color-danger)',
]

const palette = computed(() => {
  const list = props.colors.filter((c) => !!c)
  return list.length ? list : DEFAULT_COLORS
})

/** 窄屏自动减轨道 */
const laneCount = computed(() => {
  const max = Math.max(1, Math.round(props.lanes))
  const w = width.value
  if (w && w < 300) return 1
  if (w && w < 460) return Math.min(2, max)
  return max
})

/** 容器高度（px） */
const baseHeight = computed(() => {
  if (typeof props.height === 'number') return props.height
  const n = Number.parseFloat(String(props.height))
  return Number.isFinite(n) ? n : 132
})

/** 窄屏减轨时高度一起收，不留大片空白 */
const autoHeight = computed(() => {
  const full = Math.max(1, Math.round(props.lanes))
  if (laneCount.value >= full) return baseHeight.value
  return Math.round((baseHeight.value / full) * laneCount.value)
})

/** 单个字符的宽度估算，只用来算「一份内容有多长」，误差不影响排版 */
function charWidth(ch: string, font: number) {
  if (/[\u2e80-\u9fff\uff00-\uffef\u3000-\u303f]/.test(ch)) return font
  if (ch === ' ') return font * 0.3
  return font * 0.56
}

function estText(text: string, font: number) {
  let w = 0
  for (const ch of text) w += charWidth(ch, font)
  return w
}

interface Cell {
  key: string
  text: string
  color?: string
  icon?: string
  /** 在原始 items 里的下标 */
  index: number
}

interface Lane {
  key: number
  top: string
  cells: Cell[]
  /** 一份内容的估算宽度 */
  estWidth: number
  speed: number
}

const laneList = computed<Lane[]>(() => {
  const items = list.value
  const count = laneCount.value
  if (!items.length || count < 1) return []

  const w = width.value || 720
  const font = fontPx.value
  const pad = padX.value
  const gap = itemGap.value
  const out: Lane[] = []

  for (let lane = 0; lane < count; lane++) {
    const base: Cell[] = []
    const speeds: number[] = []
    let estOne = 0
    let estMax = 0

    for (let i = lane; i < items.length; i += count) {
      const raw = items[i]
      const text = typeof raw === 'string' ? raw : raw.text
      const icon = typeof raw === 'string' ? undefined : raw.icon
      // 自带颜色优先；开了多色彩模式就按顺序从调色板里取（同一句颜色固定，重复轮次也不跳色）
      const ownColor = typeof raw === 'string' ? undefined : raw.color
      const color =
        ownColor ?? (props.colorful ? palette.value[i % palette.value.length] : undefined)
      const own = typeof raw === 'string' ? undefined : (raw as BarrageItem).speed
      speeds.push(Math.max(12, own ?? props.speed))

      const cellW = estText(text, font) + pad * 2 + (icon ? font + 6 : 0) + gap
      estOne += cellW
      estMax = Math.max(estMax, cellW)
      base.push({ key: `${lane}-${i}`, text, color, icon, index: i })
    }

    if (!base.length) continue

    // 一份内容必须能盖住视口，否则右侧会露出空白
    const need = Math.ceil((w + estMax) / Math.max(1, estOne))
    const rounds = reduced.value ? 1 : Math.max(1, props.rounds, need)

    const cells: Cell[] = []
    for (let r = 0; r < rounds; r++) {
      for (const c of base) cells.push({ ...c, key: `${c.key}-r${r}` })
    }

    out.push({
      key: lane,
      top: `${((lane + 0.5) / count) * 100}%`,
      cells,
      estWidth: estOne * rounds,
      speed: speeds.reduce((a, b2) => a + b2, 0) / Math.max(1, speeds.length),
    })
  }

  return out
})

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    is('bordered', props.bordered),
    is('pause-hover', props.pauseOnHover),
    is('mask', props.mask),
  ),
)

const style = computed(() => ({
  '--cgx-barrage-height': `${autoHeight.value}px`,
  '--cgx-barrage-lanes': String(laneCount.value),
}))

/** 每条轨道的动画：时长按「一份内容宽度 / 速度」算，速度就是 props.speed 的 px/s */
function trackStyle(lane: Lane): Record<string, string> {
  const measured = copyWidths.value[lane.key]
  const copyW = measured && measured > 4 ? measured : lane.estWidth
  const speed = Math.max(12, lane.speed)
  const dur =
    props.duration && props.duration > 0
      ? props.duration
      : Math.min(600, Math.max(2, copyW / speed))
  // 负 delay：首屏就是满的，各轨道错开相位
  const delay = -Math.round(((dur * lane.key) / Math.max(1, laneList.value.length)) * 100) / 100
  return {
    animationDuration: `${Math.round(dur * 100) / 100}s`,
    animationDelay: `${delay}s`,
    animationIterationCount: props.loop ? 'infinite' : '1',
  }
}

function copyRef(laneKey: number, copy: number) {
  const cacheKey = `${laneKey}-${copy}`
  let fn = refSetters.get(cacheKey)
  if (!fn) {
    fn = (el: unknown) => {
      if (copy !== 0) return
      if (el) copyEls.set(laneKey, el as HTMLElement)
      else copyEls.delete(laneKey)
    }
    refSetters.set(cacheKey, fn)
  }
  return fn
}

function measureWidth() {
  const el = viewport.value
  if (!el) return
  const w = el.clientWidth
  if (w > 0) width.value = w
}

function measureCopies() {
  if (typeof document === 'undefined') return
  const next: Record<number, number> = {}
  let changed = false
  for (const [key, el] of copyEls) {
    const w = el.getBoundingClientRect().width
    if (w <= 0) continue
    next[key] = Math.round(w)
    if (Math.abs((copyWidths.value[key] ?? 0) - next[key]) > 1) changed = true
  }
  if (changed) copyWidths.value = next
}

function measure() {
  measureWidth()
  void nextTick(measureCopies)
}

function readMotion() {
  reduced.value = !!motionQuery?.matches
}

/** 轨道内容变了（rounds 变化 / 文案变化）就重新量一次 */
watch(
  () => laneList.value.map((lane) => `${lane.key}:${lane.cells.length}`).join('|'),
  () => {
    void nextTick(measureCopies)
  },
)

watch(fontPx, () => {
  void nextTick(measureCopies)
})

onMounted(() => {
  measure()
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    readMotion()
    motionQuery.addEventListener?.('change', readMotion)
  }
  if (typeof ResizeObserver !== 'undefined' && viewport.value) {
    ro = new ResizeObserver(measure)
    ro.observe(viewport.value)
  } else {
    window.addEventListener('resize', measure)
  }
  void document.fonts?.ready.then(measureCopies)
})

onBeforeUnmount(() => {
  ro?.disconnect()
  ro = null
  motionQuery?.removeEventListener?.('change', readMotion)
  window.removeEventListener('resize', measure)
  copyEls.clear()
  refSetters.clear()
})

defineExpose({ measure })
</script>

<template>
  <div :class="classes" :style="style">
    <div ref="viewport" :class="e('viewport')">
      <div v-for="lane in laneList" :key="lane.key" :class="e('lane')" :style="{ top: lane.top }">
        <div :class="e('track')" :style="trackStyle(lane)">
          <!-- 两份一模一样的内容首尾相接，平移到 -50% 正好接上，永远无缝 -->
          <div
            v-for="copy in [0, 1]"
            :key="copy"
            :ref="copyRef(lane.key, copy)"
            :class="[e('copy'), copy ? e('copy-dup') : '']"
            :aria-hidden="copy ? 'true' : undefined"
          >
            <div
              v-for="cell in lane.cells"
              :key="cell.key"
              :class="e('item')"
              :style="cell.color ? { color: cell.color } : undefined"
              @click="emit('item-click', list[cell.index], cell.index)"
            >
              <slot name="item" :text="cell.text" :item="list[cell.index]" :index="cell.index">
                <CgxIcon v-if="cell.icon" :name="cell.icon" :size="fontPx - 1" :class="e('icon')" />
                <span :class="e('text')">{{ cell.text }}</span>
              </slot>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.cgx-barrage {
  position: relative;
  width: 100%;
  height: var(--cgx-barrage-height, 132px);
  overflow: hidden;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-2);
  border-radius: var(--cgx-radius-lg);
}

.cgx-barrage.cgx-is-bordered {
  border: 1px solid var(--cgx-color-border);
  background: var(--cgx-color-surface-2);
}

.cgx-barrage--sm {
  font-size: var(--cgx-font-size-xs);
}

.cgx-barrage.cgx-is-mask {
  mask-image: linear-gradient(
    90deg,
    transparent 0,
    #000 5%,
    #000 95%,
    transparent 100%
  );
  -webkit-mask-image: linear-gradient(
    90deg,
    transparent 0,
    #000 5%,
    #000 95%,
    transparent 100%
  );
}

.cgx-barrage__viewport {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.cgx-barrage__lane {
  position: absolute;
  left: 0;
  right: 0;
  height: 0;
  transform: translateY(-50%);
}

.cgx-barrage__track {
  display: flex;
  align-items: center;
  width: max-content;
  will-change: transform;
  animation-name: cgx-barrage-marquee;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  animation-fill-mode: both;
}

.cgx-barrage__copy {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--cgx-barrage-gap, 26px);
  /* 末尾留同样宽的空隙，接上第二份时和轨道内间距一致 */
  padding-right: var(--cgx-barrage-gap, 26px);
}

.cgx-barrage--sm .cgx-barrage__copy {
  --cgx-barrage-gap: 20px;
}

.cgx-barrage__item {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 6px;
  padding: 4px 13px;
  white-space: nowrap;
  border-radius: 999px;
  background: var(--cgx-color-surface);
  border: 1px solid var(--cgx-color-border);
  box-shadow: var(--cgx-shadow-xs);
  line-height: 1.5;
  cursor: pointer;
}

.cgx-barrage--sm .cgx-barrage__item {
  padding: 2px 10px;
}

.cgx-barrage__icon {
  flex: none;
  color: var(--cgx-color-primary);
}

.cgx-barrage__text {
  display: inline-block;
}

.cgx-barrage__item:hover {
  color: var(--cgx-color-primary);
  border-color: var(--cgx-color-primary);
}

.cgx-is-pause-hover:hover .cgx-barrage__track {
  animation-play-state: paused;
}

@keyframes cgx-barrage-marquee {
  from {
    transform: translate3d(0, 0, 0);
  }

  to {
    transform: translate3d(-50%, 0, 0);
  }
}

/* 减少动态：不飘了，按行静态排开 */
@media (prefers-reduced-motion: reduce) {
  .cgx-barrage {
    height: auto;
  }

  .cgx-barrage__viewport {
    position: static;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 4px 0;
  }

  .cgx-barrage__lane {
    position: static;
    height: auto;
    transform: none;
    display: contents;
  }

  .cgx-barrage__track {
    display: contents;
    animation: none !important;
  }

  .cgx-barrage__copy {
    display: contents;
  }

  .cgx-barrage__copy-dup {
    display: none;
  }

  .cgx-barrage__item {
    animation: none !important;
    transform: none !important;
  }
}
</style>

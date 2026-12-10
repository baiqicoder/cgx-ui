<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit } from '../../utils'
import type { CountToEasing, CountToEffect } from './types'

defineOptions({ name: 'CgxCountTo' })

const props = withDefaults(
  defineProps<{
    /** 目标数值（字符串里的逗号 / 空格会被忽略） */
    value?: number | string
    /** 起始数值；不填则从上一次显示的值开始（首次为 0） */
    from?: number
    /** 动画时长（ms） */
    duration?: number
    /** 开始前延迟（ms） */
    delay?: number
    /** 动画效果 */
    effect?: CountToEffect
    /** 缓动曲线 */
    easing?: CountToEasing
    /** 小数位 */
    decimals?: number
    /** 千分位分隔符，传空字符串关闭 */
    separator?: string
    /** 小数点字符 */
    decimal?: string
    prefix?: string
    suffix?: string
    /** 挂载后自动播放；关闭时首帧直接显示目标值 */
    autoplay?: boolean
    /** flip 效果的最小刷新间隔（ms），越小越细腻 */
    step?: number
    /** 字号，数字按 px 处理 */
    fontSize?: number | string
    /** 颜色 */
    color?: string
    /** 等宽数字字体 */
    mono?: boolean
  }>(),
  {
    value: 0,
    duration: 1200,
    delay: 0,
    effect: 'roll',
    easing: 'easeOutCubic',
    decimals: 0,
    separator: ',',
    decimal: '.',
    autoplay: true,
    step: 90,
    mono: false,
  },
)

const emit = defineEmits<{
  (e: 'start'): void
  (e: 'change', value: number): void
  (e: 'finish'): void
}>()

const { b, e, m, is, join, cssVars } = useNamespace('count-to')

/* ---------------- 缓动 ---------------- */

const EASINGS: Record<CountToEasing, (t: number) => number> = {
  linear: (t) => t,
  easeIn: (t) => t * t * t,
  easeOut: (t) => 1 - Math.pow(1 - t, 3),
  easeInOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
  easeOutExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  easeOutBack: (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2),
  easeOutElastic: (t) => {
    if (t <= 0 || t >= 1) return t
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1
  },
}

/* ---------------- 状态 ---------------- */

const target = computed(() => {
  const raw = props.value
  const n = typeof raw === 'number' ? raw : Number(String(raw ?? '').replace(/[,\s_]/g, ''))
  return Number.isFinite(n) ? n : 0
})

/** 当前（连续）值，所有效果都由它派生 */
const current = ref(props.from ?? 0)
const running = ref(false)

let raf = 0
let timer: ReturnType<typeof setTimeout> | undefined
let mounted = false
/** 下一次 start 是否回到 from（首次 / reset 之后） */
let useFrom = true
let startAt = 0
let fromValue = 0
let toValue = 0
let lastCommit = 0

const hasRaf = typeof requestAnimationFrame === 'function'

const stopRaf = () => {
  if (raf) cancelAnimationFrame(raf)
  raf = 0
}

const stopTimer = () => {
  if (timer) clearTimeout(timer)
  timer = undefined
}

const tick = (now: number) => {
  const total = Math.max(1, props.duration)
  const t = Math.min(1, (now - startAt) / total)
  const eased = (EASINGS[props.easing] ?? EASINGS.easeOutCubic)(t)
  const next = fromValue + (toValue - fromValue) * eased
  // flip 效果没必要每帧重绘，按 step 节流
  const commit =
    props.effect !== 'flip' || t >= 1 || now - lastCommit >= Math.max(16, props.step)
  if (commit) {
    lastCommit = now
    current.value = t >= 1 ? toValue : next
    emit('change', current.value)
  }
  if (t < 1) {
    raf = requestAnimationFrame(tick)
    return
  }
  raf = 0
  current.value = toValue
  running.value = false
  emit('change', toValue)
  emit('finish')
}

const start = () => {
  stopRaf()
  stopTimer()
  toValue = target.value
  fromValue = useFrom && props.from !== undefined ? props.from : current.value
  useFrom = false

  if (!hasRaf || props.duration <= 0 || fromValue === toValue) {
    current.value = toValue
    running.value = false
    emit('change', toValue)
    emit('finish')
    return
  }

  running.value = true
  current.value = fromValue
  emit('start')

  const run = () => {
    startAt = performance.now()
    lastCommit = 0
    raf = requestAnimationFrame(tick)
  }

  if (props.delay > 0) timer = setTimeout(run, props.delay)
  else run()
}

/** 暂停在当前值，再调 start() 会从这里继续 */
const pause = () => {
  stopRaf()
  stopTimer()
  running.value = false
}

/** 回到起点（下次 start 从 from 开始） */
const reset = () => {
  pause()
  useFrom = true
  current.value = props.from ?? 0
  emit('change', current.value)
}

/** 直接跳到目标值 */
const finish = () => {
  pause()
  current.value = target.value
  emit('change', current.value)
}

onMounted(() => {
  mounted = true
  if (props.autoplay) start()
  else current.value = target.value
})

watch(target, () => {
  if (!mounted) return
  start()
})

onBeforeUnmount(() => {
  stopRaf()
  stopTimer()
})

defineExpose({ start, pause, reset, finish })

/* ---------------- 格式化 ---------------- */

const decCount = computed(() => Math.max(0, Math.min(10, Math.round(props.decimals))))

/** 负数符号按目标值决定，避免动画过冲时符号闪烁 */
const negative = computed(() => target.value < 0 || (props.from ?? 0) < 0)

const format = (value: number) => {
  const fixed = Math.abs(value).toFixed(decCount.value)
  const [int, dec] = fixed.split('.')
  const grouped = props.separator ? int.replace(/\B(?=(\d{3})+(?!\d))/g, props.separator) : int
  return grouped + (dec ? props.decimal + dec : '')
}

/** count / flip 用的整串文本 */
const text = computed(() => (negative.value ? '-' : '') + format(current.value))

const flipChars = computed(() => text.value.split(''))

/* ---------------- 逐位滚动 ---------------- */

/** 滚动条里排的 0~9，末尾多一个 0，滚到 9→0 时不会出现空白 */
const STRIP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0]

type RollSlot =
  | { key: string; kind: 'digit'; offset: number; blank: boolean }
  | { key: string; kind: 'char'; text: string; blank: boolean }

/** 整数位数：按 from / value 的较大值预留，动画过程中布局不跳 */
const intDigits = computed(() => {
  const maxAbs = Math.max(Math.abs(target.value), Math.abs(props.from ?? 0), Math.abs(current.value))
  return Math.max(1, String(Math.floor(maxAbs)).length)
})

/** 目标值在某一位上的数字，用来判断这一位是不是已经「停稳」 */
const targetDigit = (place: number) =>
  ((Math.floor(Math.abs(target.value) / place + 1e-9) % 10) + 10) % 10

const rollSlots = computed<RollSlot[]>(() => {
  const live = running.value
  // 停下来时先把「整个值」按小数位收整，抹掉浮点误差（3.123 / 0.001 会算成 3122.9999…）。
  // 不能对按位缩放过之后的 pos 取整：86 / 10 = 8.6，四舍五入会变成 9，十位就显示成 9
  // （也就是 86 显示成 96）。收整之后再按位向下取数才是对的。
  const round = (v: number) => {
    const f = Math.pow(10, decCount.value)
    return Math.round(v * f) / f
  }
  const value = Math.abs(live ? current.value : round(current.value))
  const list: RollSlot[] = []

  const pushDigit = (key: string, place: number, blank = false) => {
    const pos = value / place
    const digit = ((Math.floor(pos + 1e-9) % 10) + 10) % 10
    // 这一位已经等于目标值了就不再往前滑：否则 8.6 会让十位停在 8 和 9 之间，看着像 9
    const settled = !live || digit === targetDigit(place)
    const frac = settled ? 0 : Math.max(0, pos - Math.floor(pos + 1e-9))
    list.push({ key, kind: 'digit', offset: digit + frac, blank })
  }

  const len = intDigits.value
  for (let i = 0; i < len; i++) {
    const rest = len - 1 - i
    const place = Math.pow(10, rest)
    const blank = place > 1 && value < place - 1e-9
    pushDigit(`i${i}`, place, blank)
    // 每三位一个分隔符：分隔符跟着它左边那位一起显隐
    if (props.separator && rest > 0 && rest % 3 === 0) {
      list.push({ key: `s${i}`, kind: 'char', text: props.separator, blank })
    }
  }

  if (decCount.value > 0) {
    list.push({ key: 'dot', kind: 'char', text: props.decimal, blank: false })
    for (let j = 0; j < decCount.value; j++) pushDigit(`d${j}`, Math.pow(10, -(j + 1)))
  }

  return list
})

/** 一条 0~9 的滚动条里，一位数字占整条的 1/11 */
const stripStyle = (offset: number) => ({
  transform: `translateY(-${(offset * 100) / STRIP.length}%)`,
})

/* ---------------- 样式 ---------------- */

const classes = computed(() =>
  join(b(), props.mono ? m('mono') : '', is('running', running.value)),
)

const styles = computed(() =>
  cssVars({
    'font-size': addUnit(props.fontSize),
    color: props.color,
  }),
)
</script>

<template>
  <span :class="classes" :style="styles">
    <span v-if="prefix || $slots.prefix" :class="e('affix')">
      <slot name="prefix">{{ prefix }}</slot>
    </span>

    <span :class="e('body')">
      <template v-if="effect === 'roll'">
        <span v-if="negative" :class="e('char')">-</span>
        <template v-for="slot in rollSlots" :key="slot.key">
          <span v-if="slot.kind === 'char'" :class="[e('char'), is('blank', slot.blank)]">
            {{ slot.text }}
          </span>
          <span v-else :class="[e('slot'), is('blank', slot.blank)]">
            <span :class="e('strip')" :style="stripStyle(slot.offset)">
              <span v-for="(d, di) in STRIP" :key="di" :class="e('num')">{{ d }}</span>
            </span>
          </span>
        </template>
      </template>

      <span v-else-if="effect === 'count'" :class="e('text')">{{ text }}</span>

      <template v-else>
        <span v-for="(ch, i) in flipChars" :key="`${i}-${ch}`" :class="e('flip')">{{ ch }}</span>
      </template>
    </span>

    <span v-if="suffix || $slots.suffix" :class="e('affix')">
      <slot name="suffix">{{ suffix }}</slot>
    </span>
  </span>
</template>

<style>
.cgx-count-to {
  --cgx-count-to-line: 1.2em;

  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-count-to-font-size, 28px);
  font-weight: 600;
  line-height: 1.2;
  color: var(--cgx-count-to-color, var(--cgx-color-text));
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum';
}

.cgx-count-to--mono {
  font-family: var(--cgx-font-mono);
  font-weight: 500;
}

.cgx-count-to__body {
  display: inline-flex;
  align-items: center;
  perspective: 420px;
}

.cgx-count-to__affix {
  font-size: 0.6em;
  font-weight: 500;
  line-height: 1;
  color: var(--cgx-color-text-3);
}

.cgx-count-to__text {
  white-space: nowrap;
}

/* ---- 逐位滚动 ---- */

.cgx-count-to__slot {
  display: inline-block;
  height: var(--cgx-count-to-line);
  overflow: hidden;
  line-height: var(--cgx-count-to-line);
}

.cgx-count-to__strip {
  display: flex;
  flex-direction: column;
  will-change: transform;
}

.cgx-count-to__num {
  height: var(--cgx-count-to-line);
  line-height: var(--cgx-count-to-line);
  text-align: center;
}

.cgx-count-to__char {
  line-height: var(--cgx-count-to-line);
}

.cgx-count-to__slot.cgx-is-blank,
.cgx-count-to__char.cgx-is-blank {
  visibility: hidden;
}

/* ---- 翻牌 ---- */

.cgx-count-to__flip {
  display: inline-block;
  line-height: var(--cgx-count-to-line);
  transform-origin: center center;
  animation: cgx-count-to-flip 260ms var(--cgx-ease-out);
}

@keyframes cgx-count-to-flip {
  from {
    opacity: 0.15;
    transform: rotateX(-90deg);
  }

  to {
    opacity: 1;
    transform: rotateX(0deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cgx-count-to__flip {
    animation: none;
  }
}
</style>

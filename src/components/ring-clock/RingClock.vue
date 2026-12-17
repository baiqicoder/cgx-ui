<script setup lang="ts">
/**
 * 环形钟
 *
 * 三个同心圆环分别走秒 / 分 / 时，中间是数字时间。
 * 秒环最长（最外），一眼能看出「这一分钟过去多少了」。
 *
 * 环用 stroke-dasharray + stroke-dashoffset 画进度：
 *   dasharray 设成整个周长，dashoffset 从周长（空）到 0（满）。
 * 秒环给 1s 线性过渡，看起来是连续走的；分环 / 时环慢，
 * 用长一点的 transition 平滑过去，不会一秒一跳。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxRingClock' })

const props = withDefaults(
  defineProps<{
    /** 直径，数字按 px 处理 */
    size?: number | string
    /** 秒环 */
    showSecond?: boolean
    /** 中心日期 */
    showDate?: boolean
    /** 秒环连续走；关掉就是每秒跳一格 */
    smooth?: boolean
    /** 环的粗细，按 viewBox 单位（0~50 之间比较合适） */
    strokeWidth?: number
    /** 固定时间；不传则跟随系统时钟 */
    value?: Date | number
  }>(),
  {
    size: 180,
    showSecond: true,
    showDate: true,
    smooth: true,
    strokeWidth: 2.6,
  },
)

const { b, is, join } = useNamespace('ring-clock')
const { locale, t } = useLocale()

const pad = (n: number) => String(n).padStart(2, '0')
const toDate = (v?: Date | number) => (v === undefined ? new Date() : new Date(v))

const now = ref(toDate(props.value))
/** 秒环单独走，每帧更新才够平滑 */
const sweepSec = ref(0)

let raf = 0
let timer = 0

const frozen = computed(() => props.value !== undefined)

const classes = computed(() =>
  join(b(), is('smooth', props.smooth && props.showSecond)),
)

const style = computed(() => ({ '--cgx-ring-clock-size': addUnit(props.size) }))

/* ---------------- 三个环 ---------------- */

/** 半径：秒最外、分中间、时最内 */
const RINGS = { second: 44, minute: 36, hour: 28 } as const

const circumference = (r: number) => 2 * Math.PI * r

/** 进度 0~1 → dashoffset */
const dashOffset = (r: number, p: number) => circumference(r) * (1 - Math.min(1, Math.max(0, p)))

const secProgress = computed(() => {
  if (!props.showSecond) return 0
  const d = now.value
  if (props.smooth && !frozen.value) return sweepSec.value / 60
  return (d.getSeconds() + d.getMilliseconds() / 1000) / 60
})

const minProgress = computed(() => {
  const d = now.value
  return (d.getMinutes() + d.getSeconds() / 60) / 60
})

const hourProgress = computed(() => {
  const d = now.value
  return ((d.getHours() % 12) + d.getMinutes() / 60) / 12
})

const rings = computed(() => [
  {
    key: 'hour',
    r: RINGS.hour,
    p: hourProgress.value,
    mod: 'hour',
    delay: '0s',
  },
  {
    key: 'minute',
    r: RINGS.minute,
    p: minProgress.value,
    mod: 'minute',
    delay: '0s',
  },
  ...(props.showSecond
    ? [
        {
          key: 'second',
          r: RINGS.second,
          p: secProgress.value,
          mod: 'second',
          // 平滑模式下每帧都在变，过渡会让它「追不上」，所以只有跳秒才加过渡
          delay: props.smooth ? '0s' : '0s',
        },
      ]
    : []),
])

const dash = (r: number) => circumference(r)

/* ---------------- 数字 ---------------- */

const hh = computed(() => pad(now.value.getHours()))
const mm = computed(() => pad(now.value.getMinutes()))
const ss = computed(() => pad(now.value.getSeconds()))

const dateText = computed(() => {
  const d = now.value
  const L = locale.value
  return t(L.ringClockDate, {
    month: L.months[d.getMonth()],
    day: d.getDate(),
    week: L.weekdayNames[d.getDay()],
  })
})

const ariaLabel = computed(() => {
  const d = now.value
  const L = locale.value
  const parts = [
    props.showSecond
      ? t(L.timeLabelSecond, { hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds() })
      : t(L.timeLabel, { hour: d.getHours(), minute: d.getMinutes() }),
  ]
  if (props.showDate) parts.push(dateText.value)
  return parts.join(L.listSeparator)
})

/* ---------------- 走时 ---------------- */

const stop = () => {
  if (raf) cancelAnimationFrame(raf)
  if (timer) clearTimeout(timer)
  raf = 0
  timer = 0
}

const runSweep = () => {
  const step = () => {
    const d = new Date()
    sweepSec.value = d.getSeconds() + d.getMilliseconds() / 1000
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}

/** 对齐整秒，避免越走越偏 */
const runTick = () => {
  now.value = new Date()
  timer = window.setTimeout(runTick, 1000 - (Date.now() % 1000) + 12)
}

const start = () => {
  stop()
  if (frozen.value) {
    sweepSec.value = now.value.getSeconds() + now.value.getMilliseconds() / 1000
    return
  }
  runTick()
  if (props.smooth && props.showSecond) runSweep()
}

onMounted(start)

watch(
  () => props.value,
  (v) => {
    now.value = toDate(v)
    start()
  },
)

watch([() => props.smooth, () => props.showSecond], start)

onBeforeUnmount(stop)
</script>

<template>
  <div :class="classes" :style="style" role="img" :aria-label="ariaLabel">
    <svg class="cgx-ring-clock__dial" viewBox="0 0 100 100" aria-hidden="true">
      <!-- 底环：三条淡的轨道 -->
      <circle
        v-for="ring in rings"
        :key="`track-${ring.key}`"
        class="cgx-ring-clock__track"
        :class="`cgx-ring-clock__track--${ring.mod}`"
        cx="50"
        cy="50"
        :r="ring.r"
        :stroke-width="strokeWidth"
        :stroke-dasharray="dash(ring.r)"
        stroke-dashoffset="0"
        transform="rotate(-90 50 50)"
      />

      <!-- 进度环 -->
      <circle
        v-for="ring in rings"
        :key="`bar-${ring.key}`"
        class="cgx-ring-clock__bar"
        :class="`cgx-ring-clock__bar--${ring.mod}`"
        cx="50"
        cy="50"
        :r="ring.r"
        :stroke-width="strokeWidth"
        :stroke-dasharray="dash(ring.r)"
        :stroke-dashoffset="dashOffset(ring.r, ring.p)"
        stroke-linecap="round"
        transform="rotate(-90 50 50)"
      />
    </svg>

    <!-- 中心数字。整块 aria-hidden：外面 aria-label 已经念过一遍了 -->
    <div class="cgx-ring-clock__center" aria-hidden="true">
      <p class="cgx-ring-clock__time">
        <span class="cgx-ring-clock__hm">{{ hh }}:{{ mm }}</span>
        <span v-if="showSecond" class="cgx-ring-clock__s">{{ ss }}</span>
      </p>
      <p v-if="showDate" class="cgx-ring-clock__date">{{ dateText }}</p>
    </div>
  </div>
</template>

<style>
.cgx-ring-clock {
  --cgx-ring-clock-size: 180px;
  --cgx-ring-clock-hour: var(--cgx-color-primary, #8c4a3f);
  --cgx-ring-clock-minute: var(--cgx-color-success, #55705a);
  --cgx-ring-clock-second: var(--cgx-color-warning, #b1842f);
  --cgx-ring-clock-track: var(--cgx-color-border, rgba(120, 100, 74, 0.2));

  position: relative;
  display: inline-grid;
  place-items: center;
  width: var(--cgx-ring-clock-size);
  height: var(--cgx-ring-clock-size);
  font-family: var(--cgx-font-body, system-ui, sans-serif);
  color: var(--cgx-color-text, #3a332c);
}

.cgx-ring-clock__dial {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  fill: none;
}

/* ---- 轨道 ---- */

.cgx-ring-clock__track {
  stroke: var(--cgx-ring-clock-track);
  opacity: 0.5;
}

/* ---- 进度环 ---- */

.cgx-ring-clock__bar {
  transition:
    stroke-dashoffset var(--cgx-duration-slow, 320ms) var(--cgx-ease-out, cubic-bezier(0.22, 1, 0.36, 1)),
    opacity var(--cgx-duration, 240ms) var(--cgx-ease);
}

.cgx-ring-clock__bar--hour {
  stroke: var(--cgx-ring-clock-hour);
}

.cgx-ring-clock__bar--minute {
  stroke: var(--cgx-ring-clock-minute);
}

.cgx-ring-clock__bar--second {
  stroke: var(--cgx-ring-clock-second);
}

/* 秒环平滑模式每帧都改，过渡反而会让它落后，这里去掉 */
.cgx-ring-clock.cgx-is-smooth .cgx-ring-clock__bar--second {
  transition: none;
}

/* 分环 / 时环走得很慢，给长一点的过渡，看着像在「挪」 */
.cgx-ring-clock__bar--hour {
  transition-duration: 900ms;
}

.cgx-ring-clock__bar--minute {
  transition-duration: 500ms;
}

/* ---- 中心 ---- */

.cgx-ring-clock__center {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  text-align: center;
  pointer-events: none;
}

.cgx-ring-clock__time {
  display: flex;
  align-items: baseline;
  gap: 0.18em;
  margin: 0;
  font-family: var(--cgx-font-mono, ui-monospace, monospace);
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.cgx-ring-clock__hm {
  font-size: calc(var(--cgx-ring-clock-size) * 0.16);
  font-weight: 600;
  letter-spacing: 0.01em;
}

.cgx-ring-clock__s {
  font-size: calc(var(--cgx-ring-clock-size) * 0.082);
  font-weight: 500;
  opacity: 0.62;
}

.cgx-ring-clock__date {
  margin: 0;
  font-size: calc(var(--cgx-ring-clock-size) * 0.062);
  letter-spacing: 0.08em;
  color: var(--cgx-color-text-3, #9c9284);
}

@media (prefers-reduced-motion: reduce) {
  .cgx-ring-clock__bar {
    transition: none;
  }
}
</style>

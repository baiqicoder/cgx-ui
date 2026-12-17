<script setup lang="ts">
/**
 * 石英钟
 *
 * SVG 画的指针钟。秒针默认连续扫动（石英机芯的扫秒），
 * 时针分针用 CSS transition，每分钟 / 每小时平滑挪过去，不会硬跳。
 *
 * 为什么秒针和其余指针分开更新：
 *   秒针要每帧算（扫秒），时针分针每秒算一次就够。
 *   分开之后每帧只有秒针那一个 <g> 的 transform 变，
 *   不会把整个表盘（60 条刻度 + 12 个数字）每帧重算一遍。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxAnalogClock' })

const props = withDefaults(
  defineProps<{
    /** 表盘直径，数字按 px 处理 */
    size?: number | string
    /** 表盘风格：古典 / 极简 / 夜光 */
    variant?: 'classic' | 'minimal' | 'lumen'
    /** 秒针 */
    showSecond?: boolean
    /** 1~12 时标 */
    showNumbers?: boolean
    /** 三点钟方向的日期窗 */
    showDate?: boolean
    /** 秒针连续扫动；关掉就是每秒跳一格 */
    smooth?: boolean
    /** 固定时间；不传则跟随系统时钟 */
    value?: Date | number
  }>(),
  {
    size: 180,
    variant: 'classic',
    showSecond: true,
    showNumbers: true,
    showDate: true,
    smooth: true,
  },
)

const { b, m, is, join } = useNamespace('analog-clock')
const { locale, t } = useLocale()

const toDate = (v?: Date | number) => (v === undefined ? new Date() : new Date(v))

const now = ref(toDate(props.value))
/** 秒针角度单独走，每帧更新 */
const sweep = ref(0)

let raf = 0
let timer = 0

/** 传了 value 就当静态展示，不跑时钟 */
const frozen = computed(() => props.value !== undefined)

const classes = computed(() =>
  join(b(), m(props.variant), is('smooth', props.smooth && props.showSecond)),
)

const style = computed(() => ({ '--cgx-analog-clock-size': addUnit(props.size) }))

/* ---------------- 角度 ---------------- */

const secDeg = computed(() => {
  const d = now.value
  if (props.smooth) {
    // 扫秒：把毫秒也算进去，秒针才走得连续
    return frozen.value ? d.getSeconds() * 6 + d.getMilliseconds() * 0.006 : sweep.value
  }
  return d.getSeconds() * 6
})

const minDeg = computed(() => {
  const d = now.value
  return (d.getMinutes() + d.getSeconds() / 60) * 6
})

const hourDeg = computed(() => {
  const d = now.value
  return ((d.getHours() % 12) + d.getMinutes() / 60) * 30
})

/**
 * 指针旋转用 CSS transform 而不是 SVG 的 transform 属性，
 * 因为只有 CSS transform 才能吃到 transition。
 * transform-origin 配 transform-box: view-box，按 viewBox 坐标定位到圆心。
 */
const handStyle = (deg: number) => ({ transform: `rotate(${deg}deg)` })

/* ---------------- 表盘 ---------------- */

const TICKS = Array.from({ length: 60 }, (_, i) => ({
  i,
  major: i % 5 === 0,
  deg: i * 6,
}))

const numerals = computed(() => {
  const all = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
  return all
    // 日期窗占了三点钟的位置
    .filter((n) => !(props.showDate && n === 3))
    .map((n) => {
      const rad = ((n * 30 - 90) * Math.PI) / 180
      const r = 32
      return { n, x: 50 + Math.cos(rad) * r, y: 50 + Math.sin(rad) * r }
    })
})

const dayText = computed(() => String(now.value.getDate()).padStart(2, '0'))

const ariaLabel = computed(() => {
  const d = now.value
  return t(locale.value.nowLabel, { hour: d.getHours(), minute: d.getMinutes() })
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
    sweep.value = d.getSeconds() * 6 + d.getMilliseconds() * 0.006
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}

/** 对齐到整秒，避免每秒慢半拍、越走越偏 */
const runTick = () => {
  now.value = new Date()
  timer = window.setTimeout(runTick, 1000 - (Date.now() % 1000) + 12)
}

const start = () => {
  stop()
  if (frozen.value) return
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
    <svg class="cgx-analog-clock__face" viewBox="0 0 100 100" aria-hidden="true">
      <!-- 外圈 -->
      <circle class="cgx-analog-clock__rim" cx="50" cy="50" r="49" />
      <!-- 表盘 -->
      <circle class="cgx-analog-clock__dial" cx="50" cy="50" r="46" />

      <!-- 60 条刻度，5 的倍数是长刻度 -->
      <g class="cgx-analog-clock__ticks">
        <line
          v-for="t in TICKS"
          :key="t.i"
          :class="['cgx-analog-clock__tick', t.major ? 'cgx-analog-clock__tick--major' : '']"
          x1="50"
          :y1="t.major ? 6.5 : 8"
          x2="50"
          y2="11.5"
          :transform="`rotate(${t.deg} 50 50)`"
        />
      </g>

      <!-- 时标 -->
      <g v-if="showNumbers" class="cgx-analog-clock__numerals">
        <text
          v-for="n in numerals"
          :key="n.n"
          class="cgx-analog-clock__numeral"
          :x="n.x"
          :y="n.y"
          text-anchor="middle"
          dominant-baseline="central"
        >
          {{ n.n }}
        </text>
      </g>

      <!-- 日期窗 -->
      <g v-if="showDate" class="cgx-analog-clock__date">
        <rect class="cgx-analog-clock__date-box" x="69" y="44.5" width="15" height="11" rx="2" />
        <text
          class="cgx-analog-clock__date-text"
          x="76.5"
          y="50.6"
          text-anchor="middle"
          dominant-baseline="central"
        >
          {{ dayText }}
        </text>
      </g>

      <!-- 时针 -->
      <g class="cgx-analog-clock__hand cgx-analog-clock__hand--hour" :style="handStyle(hourDeg)">
        <rect x="48.4" y="28" width="3.2" height="25" rx="1.6" />
      </g>

      <!-- 分针 -->
      <g class="cgx-analog-clock__hand cgx-analog-clock__hand--minute" :style="handStyle(minDeg)">
        <rect x="49.1" y="17" width="1.8" height="37" rx="0.9" />
      </g>

      <!-- 秒针：带一小段尾，转起来更像真表 -->
      <g
        v-if="showSecond"
        class="cgx-analog-clock__hand cgx-analog-clock__hand--second"
        :style="handStyle(secDeg)"
      >
        <line x1="50" y1="57" x2="50" y2="14" />
        <circle cx="50" cy="57" r="1.8" />
      </g>

      <!-- 中心轴 -->
      <circle class="cgx-analog-clock__cap" cx="50" cy="50" r="2.6" />
      <circle class="cgx-analog-clock__pin" cx="50" cy="50" r="1.1" />
    </svg>

    <!-- 玻璃高光：用 HTML 层做，免得 SVG 渐变要唯一 id、多实例会串 -->
    <span class="cgx-analog-clock__glass" aria-hidden="true" />
  </div>
</template>

<style>
.cgx-analog-clock {
  --cgx-analog-clock-size: 180px;
  --cgx-analog-clock-rim: #d8c8ac;
  --cgx-analog-clock-dial: #f8f3e9;
  --cgx-analog-clock-tick: #c8b89c;
  --cgx-analog-clock-tick-major: #6f6049;
  --cgx-analog-clock-numeral: #4a4034;
  --cgx-analog-clock-hand: #3a332c;
  --cgx-analog-clock-second: #a8452f;
  --cgx-analog-clock-cap: #3a332c;
  --cgx-analog-clock-pin: #f8f3e9;
  --cgx-analog-clock-date-bg: #ffffff;
  --cgx-analog-clock-date-text: #3a332c;
  --cgx-analog-clock-glow: none;

  position: relative;
  display: inline-block;
  width: var(--cgx-analog-clock-size);
  height: var(--cgx-analog-clock-size);
  border-radius: 50%;
  /* 钟体压出来的那点立体感 */
  box-shadow:
    0 12px 28px -16px rgba(40, 30, 16, 0.55),
    inset 0 0 0 1px rgba(255, 255, 255, 0.22);
}

.cgx-analog-clock__face {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  overflow: hidden;
}

.cgx-analog-clock__rim {
  fill: var(--cgx-analog-clock-rim);
}

.cgx-analog-clock__dial {
  fill: var(--cgx-analog-clock-dial);
}

/* ---- 刻度 ---- */

.cgx-analog-clock__tick {
  stroke: var(--cgx-analog-clock-tick);
  stroke-width: 0.55;
  stroke-linecap: round;
}

.cgx-analog-clock__tick--major {
  stroke: var(--cgx-analog-clock-tick-major);
  stroke-width: 1.1;
}

/* ---- 时标 ---- */

.cgx-analog-clock__numeral {
  fill: var(--cgx-analog-clock-numeral);
  font-family: var(--cgx-font-display, serif);
  font-size: 7px;
  font-weight: 600;
  user-select: none;
}

/* ---- 日期窗 ---- */

.cgx-analog-clock__date-box {
  fill: var(--cgx-analog-clock-date-bg);
  stroke: var(--cgx-analog-clock-tick-major);
  stroke-width: 0.4;
  stroke-opacity: 0.35;
}

.cgx-analog-clock__date-text {
  fill: var(--cgx-analog-clock-date-text);
  font-family: var(--cgx-font-mono, monospace);
  font-size: 6.2px;
  font-weight: 600;
  user-select: none;
}

/* ---- 指针 ---- */

.cgx-analog-clock__hand {
  /* 让 transform-origin 按 viewBox 的坐标算，而不是元素自身的 bbox */
  transform-box: view-box;
  transform-origin: 50px 50px;
}

/* 时针分针走得慢，给它一个回弹，挪的时候才不呆板 */
.cgx-analog-clock__hand--hour,
.cgx-analog-clock__hand--minute {
  transition: transform 0.5s cubic-bezier(0.34, 1.28, 0.64, 1);
}

.cgx-analog-clock__hand--hour rect,
.cgx-analog-clock__hand--minute rect {
  fill: var(--cgx-analog-clock-hand);
}

.cgx-analog-clock__hand--second line {
  stroke: var(--cgx-analog-clock-second);
  stroke-width: 0.8;
  stroke-linecap: round;
}

.cgx-analog-clock__hand--second circle {
  fill: var(--cgx-analog-clock-second);
}

.cgx-analog-clock__cap {
  fill: var(--cgx-analog-clock-cap);
}

.cgx-analog-clock__pin {
  fill: var(--cgx-analog-clock-pin);
}

/* ---- 玻璃 ---- */

.cgx-analog-clock__glass {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  pointer-events: none;
  background:
    radial-gradient(circle at 34% 26%, rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0) 46%),
    radial-gradient(circle at 72% 82%, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0) 38%);
}

/* ---------------- 风格 ---------------- */

.cgx-analog-clock--minimal {
  --cgx-analog-clock-rim: #e6e0d4;
  --cgx-analog-clock-dial: #ffffff;
  --cgx-analog-clock-tick: #d2cbbd;
  --cgx-analog-clock-tick-major: #8b8375;
  --cgx-analog-clock-numeral: #6b6357;
  --cgx-analog-clock-hand: #2f2b26;
  --cgx-analog-clock-second: #8c4a3f;
  --cgx-analog-clock-cap: #2f2b26;
  --cgx-analog-clock-pin: #ffffff;
  --cgx-analog-clock-date-bg: #f3efe6;
  --cgx-analog-clock-date-text: #3a332c;
  box-shadow:
    0 10px 24px -18px rgba(40, 30, 16, 0.45),
    inset 0 0 0 1px rgba(0, 0, 0, 0.06);
}

.cgx-analog-clock--minimal .cgx-analog-clock__glass {
  background: radial-gradient(
    circle at 34% 26%,
    rgba(255, 255, 255, 0.7),
    rgba(255, 255, 255, 0) 50%
  );
}

/* 夜光：指针自己发光 */
.cgx-analog-clock--lumen {
  --cgx-analog-clock-rim: #2b3350;
  --cgx-analog-clock-dial: #1b2136;
  --cgx-analog-clock-tick: #3b4460;
  --cgx-analog-clock-tick-major: #8392bb;
  --cgx-analog-clock-numeral: #c9d3ee;
  --cgx-analog-clock-hand: #eae2ce;
  --cgx-analog-clock-second: #d9b25c;
  --cgx-analog-clock-cap: #eae2ce;
  --cgx-analog-clock-pin: #1b2136;
  --cgx-analog-clock-date-bg: #10142a;
  --cgx-analog-clock-date-text: #c9d3ee;
  --cgx-analog-clock-glow: drop-shadow(0 0 2.4px rgba(234, 226, 206, 0.6));

  box-shadow:
    0 14px 34px -18px rgba(0, 0, 0, 0.8),
    inset 0 0 0 1px rgba(200, 214, 255, 0.14);
}

.cgx-analog-clock--lumen .cgx-analog-clock__hand {
  filter: var(--cgx-analog-clock-glow);
}

.cgx-analog-clock--lumen .cgx-analog-clock__glass {
  background: radial-gradient(
    circle at 34% 26%,
    rgba(180, 200, 255, 0.14),
    rgba(180, 200, 255, 0) 52%
  );
}

/* ---------------- 动效开关 ---------------- */

@media (prefers-reduced-motion: reduce) {
  .cgx-analog-clock__hand--hour,
  .cgx-analog-clock__hand--minute {
    transition: none;
  }
}
</style>

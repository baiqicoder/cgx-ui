<script setup lang="ts">
/**
 * 翻页钟
 *
 * 每一位数字是两片卡片：上片往下倒、下片往上翻，露出新数字。
 *
 * 和 DigitalClock 的 card 变体的区别：
 *   card 只是给数字套一张卡片底，变化时整体转一下；
 *   这里是真正的两片翻牌，能看见「旧数字倒下去、新数字升起来」。
 *
 * 静止时每个数字位只有 2 个面（上半显示新值、下半显示旧值），
 * 翻动的两个面只在 prev ≠ cur 时存在，动画跑完 prev 追平 cur 就摘掉，
 * 所以不会一直挂着 4 个节点。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxFlipClock' })

const props = withDefaults(
  defineProps<{
    /** 样式：深色翻牌 / 浅色翻牌 */
    variant?: 'classic' | 'light'
    /** 数字字号，数字按 px 处理 */
    size?: number | string
    /** 秒 */
    showSecond?: boolean
    /** 日期 */
    showDate?: boolean
    /** 星期 */
    showWeek?: boolean
    /** 12 小时制，带 AM / PM */
    hour12?: boolean
    /** 翻页动画；关掉就只是数字直接换 */
    flip?: boolean
    /** 固定时间；不传则跟随系统时钟 */
    value?: Date | number
  }>(),
  {
    variant: 'classic',
    size: 44,
    showSecond: true,
    showDate: true,
    showWeek: true,
    hour12: false,
    flip: true,
  },
)

const { b, m, is, join } = useNamespace('flip-clock')
const { locale, t } = useLocale()

/** 翻页总时长，必须和 CSS 里的 0.24s × 2 对上 */
const FLIP_MS = 480

const pad = (n: number) => String(n).padStart(2, '0')
const toDate = (v?: Date | number) => (v === undefined ? new Date() : new Date(v))

const now = ref(toDate(props.value))
let timer = 0
/** 每个数字位的翻页计时器，卸载时统一清 */
const flipTimers = new Set<ReturnType<typeof setTimeout>>()

const frozen = computed(() => props.value !== undefined)

const classes = computed(() =>
  join(b(), m(props.variant), is('flip', props.flip)),
)

const style = computed(() => ({ '--cgx-flip-clock-font': addUnit(props.size) }))

/* ---------------- 数字位 ---------------- */

interface DigitState {
  /** 现在显示的 */
  cur: string
  /** 正在翻下去的那个 */
  prev: string
}

const digits = ref<DigitState[]>([])

/** 当前该显示的一串数字，按组切好，渲染时组间插冒号 */
const groups = computed(() => {
  const d = now.value
  const h = props.hour12 ? d.getHours() % 12 || 12 : d.getHours()
  const out: string[][] = [pad(h).split(''), pad(d.getMinutes()).split('')]
  if (props.showSecond) out.push(pad(d.getSeconds()).split(''))
  return out
})

/** 拍平成一维，和 digits 一一对应 */
const flat = computed(() => groups.value.flatMap((g) => g))

/** 每个数字位在拍平数组里的起始下标，渲染时据此取对应状态 */
const groupOffsets = computed(() => {
  const out: number[] = []
  let acc = 0
  for (const g of groups.value) {
    out.push(acc)
    acc += g.length
  }
  return out
})

/** 把新值灌进去；变化的位记下旧值，等动画跑完再追平 */
function syncDigits(next: string[]) {
  if (digits.value.length !== next.length) {
    // 首次渲染，或开关了秒导致位数变化：直接重置，不翻页
    digits.value = next.map((c) => ({ cur: c, prev: c }))
    return
  }

  next.forEach((c, i) => {
    const d = digits.value[i]
    if (!d || d.cur === c) return

    d.prev = d.cur
    d.cur = c
    if (!props.flip) {
      d.prev = c
      return
    }

    // 动画跑完把 prev 追平 cur，翻动的两个面就自己消失了
    const t = setTimeout(() => {
      d.prev = c
      flipTimers.delete(t)
    }, FLIP_MS)
    flipTimers.add(t)
  })
}

watch(flat, syncDigits, { immediate: true })

/* ---------------- 日期 ---------------- */

const dateText = computed(() => {
  const d = now.value
  const L = locale.value
  return t(L.dateLabel, {
    year: d.getFullYear(),
    month: L.months[d.getMonth()],
    day: d.getDate(),
  })
})

const weekText = computed(() => locale.value.weekdayNames[now.value.getDay()])

const suffix = computed(() => {
  if (!props.hour12) return ''
  return now.value.getHours() < 12 ? locale.value.meridiemAm : locale.value.meridiemPm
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
  if (timer) clearTimeout(timer)
  timer = 0
  for (const t of flipTimers) clearTimeout(t)
  flipTimers.clear()
}

const run = () => {
  now.value = new Date()
  // 对齐整秒，免得每秒慢半拍、越走越偏
  timer = window.setTimeout(run, 1000 - (Date.now() % 1000) + 12)
}

const start = () => {
  stop()
  if (frozen.value) return
  run()
}

onMounted(start)

watch(
  () => props.value,
  (v) => {
    now.value = toDate(v)
    start()
  },
)

onBeforeUnmount(stop)
</script>

<template>
  <div :class="classes" :style="style" role="group" :aria-label="ariaLabel">
    <!--
      内部一律 aria-hidden：每个数字位有上下两片，各含一份数字，
      不挡掉的话屏幕阅读器会把时间念两遍。外面 aria-label 已经说清楚了。
    -->
    <div class="cgx-flip-clock__time" aria-hidden="true">
      <template v-for="(g, gi) in groups" :key="gi">
        <span class="cgx-flip-clock__group">
          <span
            v-for="(ch, di) in g"
            :key="`${gi}-${di}`"
            class="cgx-flip-clock__digit"
          >
            <!-- 静止：上半是新值 -->
            <span class="cgx-flip-clock__face cgx-flip-clock__face--upper">
              <span class="cgx-flip-clock__num">{{ digits[groupOffsets[gi] + di]?.cur ?? ch }}</span>
            </span>

            <!-- 静止：下半是旧值（翻动期间被 flip-lower 盖住） -->
            <span class="cgx-flip-clock__face cgx-flip-clock__face--lower">
              <span class="cgx-flip-clock__num">{{ digits[groupOffsets[gi] + di]?.prev ?? ch }}</span>
            </span>

            <!-- 翻动：上片把旧值倒下去 -->
            <span
              v-if="flip && digits[groupOffsets[gi] + di]?.prev !== digits[groupOffsets[gi] + di]?.cur"
              class="cgx-flip-clock__face cgx-flip-clock__face--flip-upper"
            >
              <span class="cgx-flip-clock__num">{{ digits[groupOffsets[gi] + di]?.prev }}</span>
            </span>

            <!-- 翻动：下片把新值升起来 -->
            <span
              v-if="flip && digits[groupOffsets[gi] + di]?.prev !== digits[groupOffsets[gi] + di]?.cur"
              class="cgx-flip-clock__face cgx-flip-clock__face--flip-lower"
            >
              <span class="cgx-flip-clock__num">{{ digits[groupOffsets[gi] + di]?.cur }}</span>
            </span>
          </span>
        </span>

        <span v-if="gi < groups.length - 1" class="cgx-flip-clock__sep">:</span>
      </template>

      <span v-if="suffix" class="cgx-flip-clock__suffix">{{ suffix }}</span>
    </div>

    <p v-if="showDate" class="cgx-flip-clock__date" aria-hidden="true">
      <span>{{ dateText }}</span>
      <span v-if="showWeek" class="cgx-flip-clock__week">{{ weekText }}</span>
    </p>
  </div>
</template>

<style>
.cgx-flip-clock {
  --cgx-flip-clock-font: 44px;
  /* 卡片宽高都按字号走，改 size 就整体缩放 */
  --cgx-flip-clock-w: 1.02em;
  --cgx-flip-clock-h: 1.42em;
  --cgx-flip-clock-bg: #2b2620;
  --cgx-flip-clock-bg-top: #38312a;
  --cgx-flip-clock-bg-bottom: #221d18;
  --cgx-flip-clock-ink: #f7f0e3;
  --cgx-flip-clock-seam: rgba(0, 0, 0, 0.62);
  --cgx-flip-clock-sep: #a89577;
  --cgx-flip-clock-date: var(--cgx-color-text-2, #6b6053);

  display: inline-flex;
  flex-direction: column;
  gap: 10px;
  font-size: var(--cgx-flip-clock-font);
  font-family: var(--cgx-font-body, system-ui, sans-serif);
}

/* ---- 浅色翻牌 ---- */

.cgx-flip-clock--light {
  --cgx-flip-clock-bg: #efe7d8;
  --cgx-flip-clock-bg-top: #f7f1e5;
  --cgx-flip-clock-bg-bottom: #e3d9c6;
  --cgx-flip-clock-ink: #3a332c;
  --cgx-flip-clock-seam: rgba(120, 100, 74, 0.34);
  --cgx-flip-clock-sep: #9c8a6e;
}

.cgx-flip-clock__time {
  display: flex;
  align-items: center;
  gap: 0.1em;
  line-height: 1;
}

.cgx-flip-clock__group {
  display: flex;
  gap: 0.04em;
}

/* ---- 单个数字位 ---- */

.cgx-flip-clock__digit {
  position: relative;
  display: block;
  width: var(--cgx-flip-clock-w);
  height: var(--cgx-flip-clock-h);
  /* 让翻动有透视，数值越大越"平"，这里取一个接近老式翻牌的角度 */
  perspective: 260px;
  font-family: var(--cgx-font-mono, ui-monospace, monospace);
  font-size: 0.92em;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--cgx-flip-clock-ink);
  line-height: 1;
}

/* 四个面共用：都是半高、裁掉溢出 */
.cgx-flip-clock__face {
  position: absolute;
  left: 0;
  display: block;
  width: 100%;
  height: 50%;
  overflow: hidden;
  background: var(--cgx-flip-clock-bg);
  backface-visibility: hidden;
}

/* 上半 */
.cgx-flip-clock__face--upper,
.cgx-flip-clock__face--flip-upper {
  top: 0;
  border-radius: 0.11em 0.11em 0 0;
  /* 中间那道缝：上半底部压一条暗线 */
  box-shadow: inset 0 -1px 0 var(--cgx-flip-clock-seam);
  background-image: linear-gradient(180deg, var(--cgx-flip-clock-bg-top), var(--cgx-flip-clock-bg));
}

/* 下半 */
.cgx-flip-clock__face--lower,
.cgx-flip-clock__face--flip-lower {
  bottom: 0;
  border-radius: 0 0 0.11em 0.11em;
  box-shadow: inset 0 1px 0 var(--cgx-flip-clock-seam);
  background-image: linear-gradient(180deg, var(--cgx-flip-clock-bg), var(--cgx-flip-clock-bg-bottom));
}

/**
 * 数字本身是「整张卡片高」的一块，靠上下偏移决定露出哪一半。
 * 用 flex 居中而不是 line-height，换字体时不会偏。
 */
.cgx-flip-clock__num {
  position: absolute;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 200%;
}

/* 上半：从顶开始，露出文字上半 */
.cgx-flip-clock__face--upper .cgx-flip-clock__num,
.cgx-flip-clock__face--flip-upper .cgx-flip-clock__num {
  top: 0;
}

/* 下半：上移一个半高，露出文字下半 */
.cgx-flip-clock__face--lower .cgx-flip-clock__num,
.cgx-flip-clock__face--flip-lower .cgx-flip-clock__num {
  top: -100%;
}

/* ---- 翻动 ---- */

.cgx-flip-clock__face--flip-upper {
  z-index: 2;
  transform-origin: center bottom;
  animation: cgx-flip-clock-fold 0.24s ease-in forwards;
}

.cgx-flip-clock__face--flip-lower {
  z-index: 3;
  /* 动画开始前先藏起来（侧面对着我们），等上半倒完再升起 */
  transform: rotateX(90deg);
  transform-origin: center top;
  animation: cgx-flip-clock-unfold 0.24s 0.24s ease-out forwards;
}

@keyframes cgx-flip-clock-fold {
  from {
    transform: rotateX(0deg);
  }
  to {
    transform: rotateX(-90deg);
  }
}

@keyframes cgx-flip-clock-unfold {
  from {
    transform: rotateX(90deg);
  }
  to {
    transform: rotateX(0deg);
  }
}

/* ---- 冒号 / 后缀 ---- */

.cgx-flip-clock__sep {
  padding: 0 0.02em;
  font-family: var(--cgx-font-mono, ui-monospace, monospace);
  font-size: 0.86em;
  font-weight: 600;
  color: var(--cgx-flip-clock-sep);
  transform: translateY(-0.02em);
  animation: cgx-flip-clock-blink 2s steps(1, end) infinite;
}

@keyframes cgx-flip-clock-blink {
  0%,
  49% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0.26;
  }
}

.cgx-flip-clock__suffix {
  margin-left: 0.14em;
  font-size: 0.36em;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--cgx-flip-clock-sep);
}

/* ---- 日期 ---- */

.cgx-flip-clock__date {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--cgx-flip-clock-date);
}

.cgx-flip-clock__week {
  padding-left: 8px;
  border-left: 1px solid var(--cgx-color-border, rgba(120, 100, 74, 0.28));
  opacity: 0.86;
}

/* 关掉翻页时不要留动画残留 */
.cgx-flip-clock:not(.cgx-is-flip) .cgx-flip-clock__face--flip-upper,
.cgx-flip-clock:not(.cgx-is-flip) .cgx-flip-clock__face--flip-lower {
  display: none;
}

@media (prefers-reduced-motion: reduce) {
  .cgx-flip-clock__face--flip-upper,
  .cgx-flip-clock__face--flip-lower,
  .cgx-flip-clock__sep {
    animation: none;
  }

  /* 不动画时上下两片必须立刻一致，否则会看到旧数字 */
  .cgx-flip-clock__face--flip-upper,
  .cgx-flip-clock__face--flip-lower {
    display: none;
  }
}
</style>

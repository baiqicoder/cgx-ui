<script setup lang="ts">
/**
 * 文字钟
 *
 * 不画表盘也不排数字，直接把时间「读」出来：
 *
 *     申时 · 午后
 *     五点二十七分
 *     二〇二六年十二月九日 星期二
 *
 * 适合做标题、屏保、纪念页里的「此刻」。
 * 每个字依次淡入，时间一变整句重排，像有人一个字一个字地说出来。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { enUS, zhCN } from '../config-provider/locales'
import type { CgxLocale } from '../config-provider/locales'

defineOptions({ name: 'CgxWordClock' })

const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg'
    /** 秒 */
    showSecond?: boolean
    /** 日期 */
    showDate?: boolean
    /** 星期 */
    showWeek?: boolean
    /** 上面那行：时辰 + 时段词 */
    showPeriod?: boolean
    /** 逐字淡入；关掉就整句一起换 */
    animate?: boolean
    /** 固定时间；不传则跟随系统时钟 */
    value?: Date | number
  }>(),
  {
    size: 'md',
    showSecond: false,
    showDate: true,
    showWeek: true,
    showPeriod: true,
    animate: true,
  },
)

const { b, m, is, join } = useNamespace('word-clock')
const { locale, t } = useLocale()
/** 中文走「时辰 + 汉字数字」，英文走英文数字 */
const isZh = computed(() => String(locale.value.name ?? '').startsWith('zh'))

/** 汉字读法字表：取文案包里的那份（zhCN 一定带），换语言时跟着变 */
type ZhWords = NonNullable<CgxLocale['wordClockZh']>
const ZH_WORDS_FALLBACK = zhCN.wordClockZh as ZhWords
const zhWords = computed<ZhWords>(() => locale.value.wordClockZh ?? ZH_WORDS_FALLBACK)

/** 英文读法词表：同上，缺省回落英文文案包 */
type EnWords = NonNullable<CgxLocale['wordClockEn']>
const EN_WORDS_FALLBACK = enUS.wordClockEn as EnWords
const enWords = computed<EnWords>(() => locale.value.wordClockEn ?? EN_WORDS_FALLBACK)

const toDate = (v?: Date | number) => (v === undefined ? new Date() : new Date(v))

const now = ref(toDate(props.value))
let timer = 0

const frozen = computed(() => props.value !== undefined)

const classes = computed(() => join(b(), m(props.size), is('animate', props.animate)))

/* ---------------- 中文数字 ---------------- */

/** 0~59 转中文：零 / 七 / 十 / 十一 / 二十 / 二十七 / 五十九 */
function cnNum(n: number, W: ZhWords): string {
  if (n === 0) return W.digits[0]
  if (n < 10) return W.digits[n]
  if (n < 20) return W.ten + (n % 10 ? W.digits[n % 10] : '')
  const tens = Math.floor(n / 10)
  const ones = n % 10
  return W.digits[tens] + W.ten + (ones ? W.digits[ones] : '')
}

/** 0~59 转英文：zero / seven / ten / twenty-seven */
function enNum(n: number, E: EnWords): string {
  if (n < 20) return E.ones[n]
  const tens = Math.floor(n / 10)
  const ones = n % 10
  return E.tens[tens] + (ones ? '-' + E.ones[ones] : '')
}

/** 年份逐位念：2026 → 二〇二六 */
function cnYear(y: number, W: ZhWords): string {
  return String(y)
    .split('')
    .map((c) => W.digits[Number(c)])
    .join('')
}

/* ---------------- 时辰 / 时段 ---------------- */

const shichen = computed(() => {
  const W = zhWords.value
  const h = now.value.getHours()
  const idx = Math.floor(((h + 1) % 24) / 2)
  return { name: `${W.shichen[idx]}${W.shichenUnit}`, range: W.shichenRanges[idx] }
})

/**
 * 时段词：比「上午 / 下午」更细一点，念出来有画面。
 * 分界按山里人的作息定的——五点天没亮就算「天将亮」，
 * 不是按钟表上的 0 点切。
 */
const period = computed(() => {
  const h = now.value.getHours()
  const min = now.value.getMinutes()
  const t = h + min / 60
  let idx = 9
  if (t < 4.5) idx = 0
  else if (t < 6) idx = 1
  else if (t < 8) idx = 2
  else if (t < 11) idx = 3
  else if (t < 13) idx = 4
  else if (t < 17) idx = 5
  // 黄昏留到 19 点：山里冬天 18:47 天刚擦黑，还算黄昏，不到「入夜」
  else if (t < 19) idx = 6
  else if (t < 21) idx = 7
  else if (t < 23) idx = 8
  return locale.value.wordClockPeriods[idx] ?? ''
})

const periodText = computed(() =>
  isZh.value ? `${shichen.value.name} · ${period.value}` : period.value,
)

/* ---------------- 时间文字 ---------------- */

const timeText = computed(() => {
  const d = now.value
  const h = d.getHours()
  const min = d.getMinutes()
  if (!isZh.value) {
    const E = enWords.value
    const hh = enNum(h % 12 || 12, E)
    const mm = min === 0 ? E.oclock : enNum(min, E)
    return props.showSecond ? `${hh} ${mm} ${enNum(d.getSeconds(), E)}` : `${hh} ${mm}`
  }
  const W = zhWords.value
  const hh = `${cnNum(h, W)}${W.hour}`
  // 整点说「整」，比「零分」自然
  const mm = min === 0 ? W.oclock : `${cnNum(min, W)}${W.minute}`
  if (!props.showSecond) return hh + mm
  const sec = d.getSeconds()
  return `${hh}${mm}${cnNum(sec, W)}${W.second}`
})

const dateText = computed(() => {
  const d = now.value
  const L = locale.value
  if (!isZh.value) {
    const base = t(L.wordClockDate, {
      year: d.getFullYear(),
      month: L.months[d.getMonth()],
      day: d.getDate(),
    })
    return props.showWeek ? `${base} ${L.weekdayNames[d.getDay()]}` : base
  }
  const W = zhWords.value
  const m = cnNum(d.getMonth() + 1, W)
  const day = cnNum(d.getDate(), W)
  const week = props.showWeek ? ` ${W.week}${L.weekdays[d.getDay()]}` : ''
  return `${cnYear(d.getFullYear(), W)}${W.year}${m}${W.month}${day}${W.day}${week}`
})

/** 逐字拆开渲染，每个字一个 span 才能错开动画 */
const timeChars = computed(() => timeText.value.split(''))
const dateChars = computed(() => dateText.value.split(''))

const ariaLabel = computed(() => {
  const d = now.value
  const L = locale.value
  const parts = [
    props.showSecond
      ? t(L.timeLabelSecond, { hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds() })
      : t(L.timeLabel, { hour: d.getHours(), minute: d.getMinutes() }),
  ]
  if (props.showPeriod) parts.push(period.value)
  if (props.showDate) parts.push(dateText.value)
  return parts.join(L.listSeparator)
})

/* ---------------- 走时 ---------------- */

const stop = () => {
  if (timer) clearTimeout(timer)
  timer = 0
}

const run = () => {
  now.value = new Date()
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
  <div :class="classes" role="group" :aria-label="ariaLabel">
    <p v-if="showPeriod" class="cgx-word-clock__period">{{ periodText }}</p>

    <!-- key 带上文字本身：时间一变整串重挂载，逐字动画就会重播 -->
    <p class="cgx-word-clock__time">
      <span
        v-for="(ch, i) in timeChars"
        :key="`${timeText}-${i}`"
        class="cgx-word-clock__char"
        :style="{ animationDelay: `${i * 38}ms` }"
        >{{ ch }}</span
      >
    </p>

    <p v-if="showDate" class="cgx-word-clock__date">
      <span
        v-for="(ch, i) in dateChars"
        :key="`${dateText}-${i}`"
        class="cgx-word-clock__char"
        :style="{ animationDelay: `${180 + i * 16}ms` }"
        >{{ ch }}</span
      >
    </p>
  </div>
</template>

<style>
.cgx-word-clock {
  --cgx-word-clock-time: 40px;
  --cgx-word-clock-period: 12px;
  --cgx-word-clock-date: 13px;

  display: flex;
  flex-direction: column;
  gap: 10px;
  font-family: var(--cgx-font-display, var(--cgx-font-body, system-ui, sans-serif));
  color: var(--cgx-color-text, #3a332c);
}

.cgx-word-clock--sm {
  --cgx-word-clock-time: 26px;
  --cgx-word-clock-period: 11px;
  --cgx-word-clock-date: 11.5px;
}

.cgx-word-clock--lg {
  --cgx-word-clock-time: 58px;
  --cgx-word-clock-period: 14px;
  --cgx-word-clock-date: 14px;
}

/* ---- 时段 ---- */

.cgx-word-clock__period {
  margin: 0;
  font-size: var(--cgx-word-clock-period);
  letter-spacing: 0.22em;
  color: var(--cgx-color-text-3, #9c9284);
}

/* ---- 主文字 ---- */

.cgx-word-clock__time {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 0.06em;
  margin: 0;
  font-size: var(--cgx-word-clock-time);
  font-weight: 600;
  line-height: 1.24;
  letter-spacing: 0.04em;
}

/* ---- 日期 ---- */

.cgx-word-clock__date {
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.04em;
  margin: 0;
  font-size: var(--cgx-word-clock-date);
  letter-spacing: 0.1em;
  color: var(--cgx-color-text-2, #6b6053);
  opacity: 0.9;
}

/* ---- 逐字动画 ---- */

.cgx-word-clock__char {
  display: inline-block;
  white-space: pre;
}

.cgx-word-clock.cgx-is-animate .cgx-word-clock__char {
  animation: cgx-word-clock-in 0.52s var(--cgx-ease-out, cubic-bezier(0.22, 1, 0.36, 1)) both;
}

@keyframes cgx-word-clock-in {
  from {
    opacity: 0;
    transform: translateY(0.18em);
    filter: blur(3px);
  }
  to {
    opacity: 1;
    transform: none;
    filter: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cgx-word-clock.cgx-is-animate .cgx-word-clock__char {
    animation: none;
  }
}
</style>

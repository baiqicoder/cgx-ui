<script setup lang="ts">
/**
 * 卡片数字钟
 *
 * 每一位数字是一张小卡片，数字变了就翻一下（rotateX 到 90° 再翻回来，
 * 侧面时看不见内容，所以切换不可见）。卡片上下两半有明暗差，
 * 看起来像机械翻牌，但不用维护「旧值」那一层 DOM。
 *
 * 可选带上日期和星期，适合放在标题、页脚、状态栏这类地方。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'

defineOptions({ name: 'CgxDigitalClock' })

const props = withDefaults(
  defineProps<{
    /** 样式：翻牌卡片 / LED / 纯文字 */
    variant?: 'card' | 'led' | 'plain'
    size?: 'sm' | 'md' | 'lg'
    /** 秒 */
    showSecond?: boolean
    /** 日期 */
    showDate?: boolean
    /** 星期 */
    showWeek?: boolean
    /** 12 小时制，带 AM / PM */
    hour12?: boolean
    /** 数字变化时翻牌 */
    flip?: boolean
    /** 固定时间；不传则跟随系统时钟 */
    value?: Date | number
  }>(),
  {
    variant: 'card',
    size: 'md',
    showSecond: true,
    showDate: true,
    showWeek: true,
    hour12: false,
    flip: true,
  },
)

const { b, m, is, join } = useNamespace('digital-clock')
const { locale, t } = useLocale()

const pad = (n: number) => String(n).padStart(2, '0')

const toDate = (v?: Date | number) => (v === undefined ? new Date() : new Date(v))

const now = ref(toDate(props.value))
let timer = 0

const frozen = computed(() => props.value !== undefined)

const classes = computed(() =>
  join(b(), m(props.variant), m(props.size), is('flip', props.flip)),
)

/* ---------------- 数字 ---------------- */

const groups = computed(() => {
  const d = now.value
  const h = props.hour12 ? d.getHours() % 12 || 12 : d.getHours()
  const out = [
    { key: 'h', digits: pad(h).split('') },
    { key: 'm', digits: pad(d.getMinutes()).split('') },
  ]
  if (props.showSecond) out.push({ key: 's', digits: pad(d.getSeconds()).split('') })
  return out
})

const suffix = computed(() => {
  if (!props.hour12) return ''
  return now.value.getHours() < 12 ? locale.value.meridiemAm : locale.value.meridiemPm
})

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
}

const run = () => {
  now.value = new Date()
  // 对齐整秒，免得每秒慢半拍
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
    <!-- 内部 aria-hidden：外面 aria-label 已经把时间日期念全了，别再念一遍 -->
    <div class="cgx-digital-clock__time" aria-hidden="true">
      <template v-for="(g, gi) in groups" :key="g.key">
        <span class="cgx-digital-clock__group">
          <span
            v-for="(d, di) in g.digits"
            :key="`${g.key}-${di}-${d}`"
            class="cgx-digital-clock__digit"
          >
            {{ d }}
          </span>
        </span>
        <span v-if="gi < groups.length - 1" class="cgx-digital-clock__sep">:</span>
      </template>
      <span v-if="suffix" class="cgx-digital-clock__suffix">{{ suffix }}</span>
    </div>

    <p v-if="showDate" class="cgx-digital-clock__date" aria-hidden="true">
      <span>{{ dateText }}</span>
      <span v-if="showWeek" class="cgx-digital-clock__week">{{ weekText }}</span>
    </p>
  </div>
</template>

<style>
.cgx-digital-clock {
  --cgx-digital-clock-font: 34px;
  --cgx-digital-clock-card: #2f2a24;
  --cgx-digital-clock-card-hi: rgba(255, 255, 255, 0.09);
  --cgx-digital-clock-card-lo: rgba(0, 0, 0, 0.28);
  --cgx-digital-clock-ink: #f8f3e9;
  --cgx-digital-clock-sep: #a89577;
  --cgx-digital-clock-date: var(--cgx-color-text-2, #6b6053);

  display: inline-flex;
  flex-direction: column;
  gap: 8px;
  font-family: var(--cgx-font-body, system-ui, sans-serif);
}

.cgx-digital-clock--sm {
  --cgx-digital-clock-font: 22px;
}

.cgx-digital-clock--lg {
  --cgx-digital-clock-font: 52px;
}

.cgx-digital-clock__time {
  display: flex;
  align-items: baseline;
  gap: 2px;
  font-size: var(--cgx-digital-clock-font);
  line-height: 1;
}

.cgx-digital-clock__group {
  display: inline-flex;
  gap: 2px;
}

/* ---- 数字卡片 ---- */

.cgx-digital-clock__digit {
  display: inline-grid;
  place-items: center;
  min-width: 0.94em;
  height: 1.34em;
  padding: 0 0.06em;
  border-radius: 0.12em;
  font-family: var(--cgx-font-mono, ui-monospace, monospace);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--cgx-digital-clock-ink);
  /* 上下两半的明暗差，模仿翻牌的两片 */
  background-color: var(--cgx-digital-clock-card);
  background-image: linear-gradient(
    180deg,
    var(--cgx-digital-clock-card-hi) 0 49.6%,
    rgba(0, 0, 0, 0.5) 49.6% 50.4%,
    var(--cgx-digital-clock-card-lo) 50.4% 100%
  );
  box-shadow:
    0 2px 6px -3px rgba(0, 0, 0, 0.5),
    inset 0 0 0 1px rgba(255, 255, 255, 0.06);
  transform-style: preserve-3d;
  backface-visibility: hidden;
}

.cgx-digital-clock__sep {
  padding: 0 0.04em;
  font-family: var(--cgx-font-mono, ui-monospace, monospace);
  font-weight: 600;
  color: var(--cgx-digital-clock-sep);
  transform: translateY(-0.04em);
  animation: cgx-dc-blink 2s steps(1, end) infinite;
}

@keyframes cgx-dc-blink {
  0%,
  49% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0.28;
  }
}

.cgx-digital-clock__suffix {
  margin-left: 0.24em;
  font-family: var(--cgx-font-mono, ui-monospace, monospace);
  font-size: 0.42em;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--cgx-digital-clock-sep);
}

/* ---- 翻牌 ---- */

/* 数字变化时元素会按 key 重建，动画跟着重放。
 * 翻到 90° 时正好是侧面、看不见内容，所以换数字不会被察觉。 */
.cgx-digital-clock--flip .cgx-digital-clock__digit {
  animation: cgx-dc-flip 0.44s cubic-bezier(0.4, 0.08, 0.6, 0.92);
}

@keyframes cgx-dc-flip {
  0% {
    transform: perspective(220px) rotateX(0deg);
  }
  48% {
    transform: perspective(220px) rotateX(-90deg);
  }
  52% {
    transform: perspective(220px) rotateX(90deg);
  }
  100% {
    transform: perspective(220px) rotateX(0deg);
  }
}

/* ---- 日期 ---- */

.cgx-digital-clock__date {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.02em;
  color: var(--cgx-digital-clock-date);
}

.cgx-digital-clock__week {
  opacity: 0.7;
}

.cgx-digital-clock--sm .cgx-digital-clock__date {
  font-size: 11px;
}

.cgx-digital-clock--lg .cgx-digital-clock__date {
  font-size: 14px;
}

/* ---------------- LED ---------------- */

.cgx-digital-clock--led {
  --cgx-digital-clock-card: #0d1410;
  --cgx-digital-clock-card-hi: rgba(90, 255, 170, 0.05);
  --cgx-digital-clock-card-lo: rgba(0, 0, 0, 0.5);
  --cgx-digital-clock-ink: #7cf0b0;
  --cgx-digital-clock-sep: #3f7d5c;
}

.cgx-digital-clock--led .cgx-digital-clock__digit {
  border-radius: 0.16em;
  text-shadow:
    0 0 0.16em rgba(124, 240, 176, 0.55),
    0 0 0.5em rgba(124, 240, 176, 0.25);
  box-shadow:
    0 2px 8px -4px rgba(0, 0, 0, 0.8),
    inset 0 0 0 1px rgba(124, 240, 176, 0.12);
}

/* ---------------- 纯文字 ---------------- */

.cgx-digital-clock--plain {
  --cgx-digital-clock-card: transparent;
  --cgx-digital-clock-ink: currentcolor;
  --cgx-digital-clock-sep: currentcolor;
}

.cgx-digital-clock--plain .cgx-digital-clock__digit {
  min-width: 0.6em;
  height: auto;
  padding: 0;
  background: none;
  box-shadow: none;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.cgx-digital-clock--plain .cgx-digital-clock__sep {
  opacity: 0.55;
  animation: none;
}

/* ---------------- 动效开关 ---------------- */

@media (prefers-reduced-motion: reduce) {
  .cgx-digital-clock--flip .cgx-digital-clock__digit {
    animation: none;
  }

  .cgx-digital-clock__sep {
    animation: none;
  }
}
</style>

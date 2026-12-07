<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'

defineOptions({ name: 'CgxCountdown' })

type TimeValue = number | string | Date

const props = withDefaults(
  defineProps<{
    /** 目标时间（Date / 时间戳 / ISO 字符串）或剩余秒数 */
    value?: TimeValue
    /** 剩余毫秒数（优先级高于 value） */
    duration?: number
    /** 显示格式，支持 YYYY MM DD HH mm ss SSS */
    format?: string
    autoStart?: boolean
    /** 只显示这几个单位，如 ['HH','mm','ss'] */
    units?: string[]
    /** 数字之间是否分隔 */
    separator?: string
    /** 结束时的文字 */
    finishedText?: string
    /** 样式：默认 / 卡片 / 极简 */
    variant?: 'default' | 'card' | 'simple'
    size?: 'sm' | 'md' | 'lg'
  }>(),
  { format: 'HH:mm:ss', autoStart: true, separator: ':', variant: 'default', size: 'md' },
)

const emit = defineEmits<{
  (e: 'finish'): void
  (e: 'change', remain: number): void
}>()

const { b, e, m, is, join } = useNamespace('countdown')

const remain = ref(0)
const running = ref(false)
let raf = 0
let endAt = 0
let finished = false

const parseTarget = (): number => {
  if (props.duration !== undefined) return Date.now() + props.duration
  const v = props.value
  if (v === undefined) return 0
  if (v instanceof Date) return v.getTime()
  if (typeof v === 'number') {
    // 小于 1e12 视为「剩余秒数」
    return v < 1e12 ? Date.now() + v * 1000 : v
  }
  const t = Date.parse(v)
  return Number.isNaN(t) ? 0 : t
}

const tick = () => {
  const now = Date.now()
  remain.value = Math.max(0, endAt - now)
  emit('change', remain.value)

  if (remain.value <= 0) {
    running.value = false
    if (!finished) {
      finished = true
      emit('finish')
    }
    return
  }
  raf = requestAnimationFrame(tick)
}

const start = () => {
  if (running.value) return
  endAt = parseTarget()
  if (!endAt) return
  finished = false
  running.value = true
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(tick)
}

const pause = () => {
  running.value = false
  cancelAnimationFrame(raf)
}

const reset = () => {
  pause()
  remain.value = Math.max(0, parseTarget() - Date.now())
  finished = false
}

const restart = () => {
  pause()
  start()
}

const pad = (n: number, len = 2) => String(n).padStart(len, '0')

interface Segment {
  key: string
  label: string
  value: string
}

const ALL_UNITS = ['YYYY', 'MM', 'DD', 'HH', 'mm', 'ss', 'SSS'] as const

const segments = computed<Segment[]>(() => {
  const total = remain.value
  const ms = total % 1000
  const s = Math.floor(total / 1000)
  const sec = s % 60
  const min = Math.floor(s / 60) % 60
  const hour = Math.floor(s / 3600) % 24
  const day = Math.floor(s / 86400)

  const raw: Record<string, string> = {
    YYYY: pad(Math.floor(day / 365), 4),
    MM: pad(Math.floor((day % 365) / 30)),
    DD: pad(day),
    HH: pad(hour),
    mm: pad(min),
    ss: pad(sec),
    SSS: pad(ms, 3),
  }

  const wanted = props.units?.length
    ? props.units
    : props.format.match(/YYYY|MM|DD|HH|mm|ss|SSS/g) ?? ['HH', 'mm', 'ss']

  const seen = new Set<string>()
  const out: Segment[] = []
  for (const unit of wanted) {
    if (!ALL_UNITS.includes(unit as (typeof ALL_UNITS)[number])) continue
    if (seen.has(unit)) continue
    seen.add(unit)
    out.push({ key: unit, label: unit, value: raw[unit] })
  }
  return out
})

const done = computed(() => remain.value <= 0 && !!endAt)

watch(
  () => [props.value, props.duration],
  () => {
    if (props.autoStart) start()
    else reset()
  },
)

onMounted(() => {
  if (props.autoStart) start()
  else reset()
})

onBeforeUnmount(() => cancelAnimationFrame(raf))

defineExpose({ start, pause, reset, restart, remain })

const classes = computed(() =>
  join(b(), m(props.variant), m(props.size), is('finished', done.value)),
)
</script>

<template>
  <div :class="classes" role="timer" :aria-live="running ? 'off' : 'polite'">
    <span v-if="done && finishedText" :class="e('finished')">{{ finishedText }}</span>
    <template v-else>
      <template v-for="(seg, i) in segments" :key="seg.key">
        <span :class="e('segment')">
          <span :class="e('value')">{{ seg.value }}</span>
          <span v-if="variant !== 'simple'" :class="e('label')">
            {{
              seg.key === 'YYYY'
                ? '年'
                : seg.key === 'MM'
                  ? '月'
                  : seg.key === 'DD'
                    ? '天'
                    : seg.key === 'HH'
                      ? '时'
                      : seg.key === 'mm'
                        ? '分'
                        : seg.key === 'ss'
                          ? '秒'
                          : ''
            }}
          </span>
        </span>
        <span
          v-if="separator && i < segments.length - 1 && variant !== 'simple'"
          :class="e('separator')"
          aria-hidden="true"
          >{{ separator }}</span
        >
      </template>
    </template>
  </div>
</template>

<style>
.cgx-countdown {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--cgx-font-mono);
  font-variant-numeric: tabular-nums;
  color: var(--cgx-color-text);
}

.cgx-countdown__segment {
  display: inline-flex;
  align-items: baseline;
  gap: 2px;
}

.cgx-countdown__value {
  font-size: var(--cgx-font-size-lg);
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1;
}

.cgx-countdown__label {
  font-family: var(--cgx-font-body);
  font-size: 10px;
  color: var(--cgx-color-text-3);
}

.cgx-countdown__separator {
  color: var(--cgx-color-text-3);
  animation: cgx-countdown-blink 1s steps(2, start) infinite;
}

@keyframes cgx-countdown-blink {
  50% {
    opacity: 0.28;
  }
}

/* 卡片样式：每一段像翻牌 */
.cgx-countdown--card .cgx-countdown__segment {
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 44px;
  padding: 6px 8px;
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  border-radius: var(--cgx-radius-md);
  box-shadow: var(--cgx-shadow-inset);
}

.cgx-countdown--card .cgx-countdown__value {
  font-size: var(--cgx-font-size-xl);
}

.cgx-countdown--card .cgx-countdown__separator {
  animation: none;
  opacity: 0.5;
}

/* 极简：只有数字 */
.cgx-countdown--simple .cgx-countdown__value {
  font-size: inherit;
  font-weight: 500;
  letter-spacing: 0;
}

.cgx-countdown--sm .cgx-countdown__value {
  font-size: var(--cgx-font-size-md);
}
.cgx-countdown--lg .cgx-countdown__value {
  font-size: var(--cgx-font-size-2xl);
}

.cgx-countdown__finished {
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
  letter-spacing: 0.08em;
}

@media (prefers-reduced-motion: reduce) {
  .cgx-countdown__separator {
    animation: none;
  }
}
</style>

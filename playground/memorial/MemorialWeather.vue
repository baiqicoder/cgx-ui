<script setup lang="ts">
/**
 * 「此刻的山上」—— 天气 + 时间
 *
 * 天光是本地时间算的（永远可用），天气来自 wttr.in（拿不到就降级）。
 * 天色、粒子、文字明暗都跟着这两样变，所以同一页面不同时刻打开是不一样的。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { CgxButton, CgxIcon } from '../../src/index'
import {
  FALLBACK_DESC,
  dateLabel,
  formatMin,
  particlesFor,
  precipitationOf,
  shichenOf,
  skyState,
} from './weather'
import { useWeather } from './use-weather'
import CityPicker from './CityPicker.vue'
import WeatherGlyph from './WeatherGlyph.vue'

/* ---------------- 时钟 ---------------- */

const now = ref(new Date())
const pad = (n: number) => String(n).padStart(2, '0')

const hh = computed(() => pad(now.value.getHours()))
const mm = computed(() => pad(now.value.getMinutes()))
const ss = computed(() => pad(now.value.getSeconds()))
const shichen = computed(() => shichenOf(now.value))
const dayLabel = computed(() => dateLabel(now.value))

/* ---------------- 天气 ----------------
 * 数据来自共享单例：全页遮罩（MemorialWeatherLayer）用的是同一份，
 * 不会各拉一次 wttr.in，也不会两边显示不一致。
 */

const { city, displayCity, cityStale, data: weather, status, errorText, reload, setCity } =
  useWeather()

/* 卡片上也能换城市 */
const pickerOpen = ref(false)
const cityBtn = ref<HTMLElement | null>(null)
const flash = ref(false)

/** 拉到新数据时闪一下温度，提示「刚刷新过」 */
watch(weather, (next, prev) => {
  if (!next || !prev || next.fetchedAt === prev.fetchedAt) return
  flash.value = true
  setTimeout(() => (flash.value = false), 900)
})

const load = () => void reload()

/* ---------------- 天光 ---------------- */

const today = computed(() => weather.value?.days[0])
const kind = computed(() => weather.value?.now.kind ?? 'clear')

const sky = computed(() =>
  skyState(now.value, kind.value, today.value?.sunrise, today.value?.sunset),
)

const precip = computed(() => precipitationOf(kind.value, sky.value.isDay))
const particles = computed(() => particlesFor(kind.value, precip.value === 'rain' ? 30 : 24))

/** 天光上写字：亮天用深墨，暗天用米白 */
const ink = computed(() =>
  sky.value.light > 0.52
    ? { main: '#2f2a22', soft: 'rgba(47, 42, 34, 0.66)', line: 'rgba(47, 42, 34, 0.16)' }
    : { main: '#f6efe2', soft: 'rgba(246, 239, 226, 0.72)', line: 'rgba(246, 239, 226, 0.2)' },
)

const cardStyle = computed(() => ({
  '--sky-top': sky.value.skyTop,
  '--sky-bottom': sky.value.skyBottom,
  '--sky-light': String(sky.value.light),
  '--sky-ink': ink.value.main,
  '--sky-ink-soft': ink.value.soft,
  '--sky-line': ink.value.line,
}))

/** 太阳 / 月亮在弧线上的位置 */
const sunLeft = computed(() => `${(sky.value.sunProgress * 100).toFixed(2)}%`)

const sunUpText = computed(() => formatMin(sky.value.sunUpMin))
const sunDownText = computed(() => formatMin(sky.value.sunDownMin))

/** 白天还剩多久 / 离天亮还有多久 */
const dayLeft = computed(() => {
  const mins = now.value.getHours() * 60 + now.value.getMinutes()
  if (sky.value.isDay) {
    const left = sky.value.sunDownMin - mins
    return { label: '距日落', text: left > 60 ? `${Math.floor(left / 60)} 小时 ${left % 60} 分` : `${left} 分钟` }
  }
  const left = mins <= sky.value.sunUpMin ? sky.value.sunUpMin - mins : 1440 - mins + sky.value.sunUpMin
  return { label: '距天亮', text: left > 60 ? `${Math.floor(left / 60)} 小时 ${left % 60} 分` : `${left} 分钟` }
})

/* ---------------- 未来几天 ---------------- */

const days = computed(() =>
  (weather.value?.days ?? []).slice(0, 3).map((d, i) => {
    const date = d.date ? new Date(`${d.date}T12:00:00`) : null
    const name = i === 0 ? '今天' : i === 1 ? '明天' : i === 2 ? '后天' : d.date
    return {
      ...d,
      name,
      day: date ? `${date.getMonth() + 1}/${date.getDate()}` : '',
      week: date ? `星期${['日', '一', '二', '三', '四', '五', '六'][date.getDay()]}` : '',
    }
  }),
)

/* ---------------- 生命周期 ---------------- */

let clockTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  clockTimer = setInterval(() => (now.value = new Date()), 1000)
})

onBeforeUnmount(() => {
  if (clockTimer) clearInterval(clockTimer)
})

defineExpose({ reload })
</script>

<template>
  <div class="sky-card" :style="cardStyle" :data-kind="kind" :data-phase="sky.phase">
    <!-- 天光背景 -->
    <div class="sky-bg" aria-hidden="true">
      <div class="sky-particles" :data-pre="precip">
        <!-- 雨丝 -->
        <template v-if="precip === 'rain'">
          <span
            v-for="p in particles"
            :key="`r${p.id}`"
            class="drop"
            :style="{
              left: `${p.left}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration * 0.62}s`,
              opacity: String(p.opacity),
            }"
          />
        </template>
        <!-- 雪 -->
        <template v-else-if="precip === 'snow'">
          <span
            v-for="p in particles"
            :key="`s${p.id}`"
            class="flake"
            :style="{
              left: `${p.left}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration * 3.4}s`,
              transform: `scale(${p.scale})`,
              opacity: String(p.opacity),
            }"
          />
        </template>
        <!-- 雾 -->
        <template v-else-if="precip === 'fog'">
          <span
            v-for="p in particles.slice(0, 5)"
            :key="`f${p.id}`"
            class="fog-bank"
            :style="{
              top: `${8 + p.id * 17}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${18 + p.id * 5}s`,
            }"
          />
        </template>
        <!-- 晴天白昼：浮尘反光 -->
        <template v-else-if="precip === 'sparkle'">
          <span
            v-for="p in particles.slice(0, 14)"
            :key="`k${p.id}`"
            class="spark"
            :style="{
              left: `${p.left}%`,
              top: `${(p.id * 29 + 9) % 82}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration * 2.6}s`,
            }"
          />
        </template>
        <!-- 晴夜：星 -->
        <template v-else-if="precip === 'star'">
          <span
            v-for="p in particles.slice(0, 26)"
            :key="`t${p.id}`"
            class="star"
            :style="{
              left: `${p.left}%`,
              top: `${(p.id * 31 + 5) % 78}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration * 3.8}s`,
              opacity: String(p.opacity),
            }"
          />
        </template>
      </div>

      <!-- 日 / 月 -->
      <span class="sky-orb" :class="{ 'is-moon': !sky.isDay }" :style="{ left: sunLeft }" />
      <div class="sky-grain" />
    </div>

    <!-- 内容 -->
    <div class="sky-body">
      <div class="sky-clock">
        <p class="clock-eyebrow">
          {{ sky.label }} · {{ shichen.name }}
        </p>
        <p class="clock-time">
          <span class="t-hm">{{ hh }}:{{ mm }}</span>
          <span class="t-s">{{ ss }}</span>
        </p>
        <p class="clock-date">{{ dayLabel }} · {{ shichen.range }}</p>
        <p class="clock-left">
          {{ dayLeft.label }}
          <strong>{{ dayLeft.text }}</strong>
        </p>
      </div>

      <div class="sky-now">
        <template v-if="status === 'ready' && weather">
          <div class="now-main">
            <span class="now-temp" :class="{ 'is-flash': flash }">{{ weather.now.temp }}°</span>
            <div class="now-desc">
              <span class="now-text">{{ weather.now.desc }}</span>
              <button
                ref="cityBtn"
                type="button"
                class="now-place"
                title="换个城市看看"
                @click="pickerOpen = true"
              >
                {{ displayCity }}<template v-if="weather.region && !cityStale"> · {{ weather.region }}</template>
                <CgxIcon name="chevron-down" :size="10" />
              </button>
            </div>
          </div>

          <dl class="now-grid">
            <div>
              <dt>体感</dt>
              <dd>{{ weather.now.feels }}°</dd>
            </div>
            <div>
              <dt>湿度</dt>
              <dd>{{ weather.now.humidity }}%</dd>
            </div>
            <div>
              <dt>风</dt>
              <dd>{{ weather.now.windDir }} {{ weather.now.windKmph }} km/h</dd>
            </div>
            <div>
              <dt>云量</dt>
              <dd>{{ weather.now.cloud }}%</dd>
            </div>
            <div>
              <dt>能见度</dt>
              <dd>{{ weather.now.visibility }} km</dd>
            </div>
            <div>
              <dt>紫外线</dt>
              <dd>{{ weather.now.uv }}</dd>
            </div>
          </dl>

          <p class="now-meta">
            <!-- 天气代码认不出来时，把接口给的原文摆出来，免得只看到一个兜底词 -->
            <span v-if="weather.now.desc === FALLBACK_DESC && weather.now.raw" class="now-raw">
              {{ weather.now.raw }}
            </span>
            <span v-if="weather.now.observedAt">观测 {{ weather.now.observedAt }}</span>
            <span class="now-origin">数据来自 wttr.in</span>
          </p>
        </template>

        <template v-else-if="status === 'loading' || status === 'idle'">
          <p class="now-empty">正在看山外的天…</p>
        </template>

        <template v-else>
          <p class="now-empty">山里的天看不到了</p>
          <p class="now-err">{{ errorText || '网络不通' }}</p>
          <CgxButton size="sm" round @click="load()">再看一眼</CgxButton>
        </template>

        <button
          v-if="status === 'ready'"
          type="button"
          class="now-refresh"
          title="重新获取"
          @click="load()"
        >
          <CgxIcon name="refresh" :size="13" />
        </button>
      </div>
    </div>

    <!-- 日出 → 日落 -->
    <div class="sky-sunbar">
      <span class="sunbar-label">{{ sunUpText }}</span>
      <div class="sunbar-track">
        <span class="sunbar-fill" :style="{ width: `${sky.sunProgress * 100}%` }" />
        <span class="sunbar-dot" :style="{ left: sunLeft }" />
      </div>
      <span class="sunbar-label">{{ sunDownText }}</span>
    </div>

    <!-- 往后三天 -->
    <div v-if="days.length" class="sky-days">
      <div v-for="d in days" :key="d.date" class="day-cell">
        <!-- 左上：哪天 -->
        <div class="day-when">
          <span class="day-name">{{ d.name }}</span>
          <span class="day-date">{{ d.day }} {{ d.week }}</span>
        </div>
        <!-- 右上：多少度 -->
        <div class="day-temp">
          <WeatherGlyph class="day-glyph" :kind="d.kind" />
          <span class="day-hi">{{ d.max }}°</span>
          <span class="day-lo">{{ d.min }}°</span>
        </div>
        <!-- 底下：什么天 · 降水 -->
        <div class="day-meta">
          <span class="day-desc">{{ d.desc }}</span>
          <span class="day-rain">降水 {{ d.chanceOfRain }}%</span>
        </div>
      </div>
    </div>

    <CityPicker
      v-model:open="pickerOpen"
      :current="city"
      :anchor="cityBtn"
      @select="setCity"
    />
  </div>
</template>

<style scoped>
.sky-card {
  position: relative;
  overflow: hidden;
  border-radius: var(--cgx-radius-lg);
  border: 1px solid var(--cgx-color-border);
  background: var(--cgx-color-surface);
  box-shadow: var(--cgx-shadow-md);
  /* 天色变了慢慢过渡，别一秒一跳 */
  transition: background-color 1.2s linear;
}

/* ---------------- 天光 ---------------- */

.sky-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(178deg, var(--sky-top), var(--sky-bottom));
  transition: background 2.4s linear;
  pointer-events: none;
}

.sky-particles {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

/* 雨：细长条斜落 */
.drop {
  position: absolute;
  top: -14%;
  width: 1px;
  height: 16px;
  border-radius: 1px;
  background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.72));
  transform: rotate(11deg);
  animation: drop-fall linear infinite;
}

@keyframes drop-fall {
  from {
    transform: translate3d(0, -20px, 0) rotate(11deg);
  }
  to {
    transform: translate3d(14px, 120vh, 0) rotate(11deg);
  }
}

/* 雪：小圆点，左右摆 */
.flake {
  position: absolute;
  top: -10%;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  animation: flake-fall linear infinite;
}

@keyframes flake-fall {
  from {
    transform: translate3d(0, -16px, 0);
  }
  50% {
    transform: translate3d(16px, 50vh, 0);
  }
  to {
    transform: translate3d(-6px, 108vh, 0);
  }
}

/* 雾：横向漂移的模糊块 */
.fog-bank {
  position: absolute;
  left: -30%;
  width: 70%;
  height: 34%;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  filter: blur(18px);
  animation: fog-drift linear infinite alternate;
}

@keyframes fog-drift {
  from {
    transform: translate3d(-8%, 0, 0);
  }
  to {
    transform: translate3d(96%, 0, 0);
  }
}

/* 晴天白昼：浮尘 */
.spark {
  position: absolute;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: rgba(255, 248, 224, 0.9);
  box-shadow: 0 0 6px rgba(255, 240, 200, 0.8);
  animation: spark-blink ease-in-out infinite;
}

@keyframes spark-blink {
  0%,
  100% {
    opacity: 0;
    transform: translateY(0) scale(0.6);
  }
  50% {
    opacity: 0.85;
    transform: translateY(-8px) scale(1);
  }
}

/* 晴夜：星 */
.star {
  position: absolute;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: #fff;
  animation: star-twinkle ease-in-out infinite;
}

@keyframes star-twinkle {
  0%,
  100% {
    opacity: 0.12;
  }
  50% {
    opacity: 0.9;
  }
}

/* 日 / 月：跟着日照进度横向移动 */
.sky-orb {
  position: absolute;
  top: 12%;
  width: 26px;
  height: 26px;
  margin-left: -13px;
  border-radius: 50%;
  background: radial-gradient(circle, #fff6d8, rgba(255, 214, 140, 0.55) 60%, transparent 72%);
  box-shadow: 0 0 26px rgba(255, 226, 160, 0.6);
  transition: left 2s linear;
}

.sky-orb.is-moon {
  top: 16%;
  width: 18px;
  height: 18px;
  margin-left: -9px;
  background: radial-gradient(circle at 34% 32%, #fdfbf0, #d8d2c4 62%, rgba(216, 210, 196, 0.2) 74%);
  box-shadow: 0 0 20px rgba(240, 236, 220, 0.45);
}

.sky-grain {
  position: absolute;
  inset: 0;
  opacity: 0.16;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E");
}

/* ---------------- 内容 ---------------- */

.sky-body {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: clamp(16px, 3vw, 40px);
  padding: clamp(20px, 3vw, 34px) clamp(18px, 3vw, 34px) clamp(14px, 2vw, 22px);
  color: var(--sky-ink);
}

.sky-clock {
  min-width: 0;
}

.clock-eyebrow {
  margin: 0 0 6px;
  font-size: 12px;
  letter-spacing: 0.22em;
  color: var(--sky-ink-soft);
}

.clock-time {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin: 0;
  font-family: var(--cgx-font-mono);
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.t-hm {
  font-size: clamp(38px, 6vw, 62px);
  font-weight: 600;
  letter-spacing: -0.02em;
}

.t-s {
  font-size: clamp(15px, 2vw, 20px);
  opacity: 0.62;
}

.clock-date {
  margin: 10px 0 0;
  font-size: 12.5px;
  letter-spacing: 0.06em;
  color: var(--sky-ink-soft);
}

.clock-left {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--sky-ink-soft);
}

.clock-left strong {
  margin-left: 4px;
  font-weight: 600;
  color: var(--sky-ink);
}

/* ---------------- 当前天气 ---------------- */

.sky-now {
  position: relative;
  min-width: 0;
}

.now-main {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.now-temp {
  font-family: var(--cgx-font-mono);
  font-size: clamp(30px, 4.4vw, 44px);
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  transition: opacity 0.4s var(--cgx-ease);
}

.now-temp.is-flash {
  animation: temp-flash 0.9s var(--cgx-ease-out);
}

@keyframes temp-flash {
  0% {
    opacity: 0.2;
    transform: translateY(4px);
  }
  100% {
    opacity: 1;
    transform: none;
  }
}

.now-desc {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-bottom: 4px;
}

.now-text {
  font-size: 15px;
  font-weight: 500;
}

.now-place {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  max-width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  font: inherit;
  font-size: 11.5px;
  color: var(--sky-ink-soft);
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color var(--cgx-duration-fast) var(--cgx-ease);
}

.now-place:hover {
  color: var(--sky-ink);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.now-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px 14px;
  margin: 14px 0 0;
  padding-top: 12px;
  border-top: 1px solid var(--sky-line);
}

.now-grid > div {
  min-width: 0;
}

.now-grid dt {
  font-size: 11px;
  color: var(--sky-ink-soft);
}

.now-grid dd {
  margin: 2px 0 0;
  font-family: var(--cgx-font-mono);
  font-size: 12.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.now-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 12px 0 0;
  font-size: 11px;
  color: var(--sky-ink-soft);
  opacity: 0.8;
}

.now-origin {
  padding-left: 10px;
  border-left: 1px solid var(--sky-line);
}

.now-raw {
  font-style: italic;
  opacity: 0.9;
}

.now-empty {
  margin: 0;
  font-size: 14px;
}

.now-err {
  margin: 4px 0 10px;
  font-family: var(--cgx-font-mono);
  font-size: 11px;
  opacity: 0.7;
  word-break: break-all;
}

.now-refresh {
  position: absolute;
  top: -2px;
  right: 0;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 1px solid var(--sky-line);
  border-radius: 50%;
  background: transparent;
  color: var(--sky-ink-soft);
  cursor: pointer;
  transition:
    color var(--cgx-duration-fast) var(--cgx-ease),
    transform var(--cgx-duration) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.now-refresh:hover {
  color: var(--sky-ink);
  border-color: var(--sky-ink-soft);
  transform: rotate(90deg);
}

/* ---------------- 日出日落 ---------------- */

.sky-sunbar {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 clamp(18px, 3vw, 34px) 14px;
  font-family: var(--cgx-font-mono);
  font-size: 11px;
  color: var(--sky-ink-soft);
}

.sunbar-track {
  position: relative;
  flex: 1;
  height: 2px;
  border-radius: 2px;
  background: var(--sky-line);
}

.sunbar-fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 2px;
  background: linear-gradient(90deg, rgba(255, 226, 160, 0.5), rgba(255, 226, 160, 0.95));
  transition: width 2s linear;
}

.sunbar-dot {
  position: absolute;
  top: 50%;
  width: 7px;
  height: 7px;
  margin-left: -3.5px;
  border-radius: 50%;
  background: #fff3d0;
  box-shadow: 0 0 10px rgba(255, 232, 176, 0.9);
  transform: translateY(-50%);
  transition: left 2s linear;
}

/* ---------------- 往后三天 ---------------- */

.sky-days {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1px;
  border-top: 1px solid var(--sky-line);
  background: var(--sky-line);
}

/* 每格三块：左上「哪天」、右上「多少度」、底下一行「什么天 · 降水」。
 * 用 grid 而不是流式排：三格的行高和列位置才会对得齐，
 * 否则文字长短一变就参差不齐（移动端尤其明显）。 */
.day-cell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) max-content;
  align-items: start;
  column-gap: 16px;
  row-gap: 8px;
  padding: 20px 24px 22px;
  background: color-mix(in srgb, var(--sky-bottom) 62%, transparent);
  backdrop-filter: blur(6px);
  color: var(--sky-ink);
}

.day-when {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.day-name {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.day-date {
  font-family: var(--cgx-font-mono);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  color: var(--sky-ink-soft);
}

.day-temp {
  display: flex;
  align-items: baseline;
  justify-self: end;
  gap: 6px;
  font-family: var(--cgx-font-mono);
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

/* 宽高交给 CSS（组件不再写内联），PC / 移动端可以分别给 */
.day-glyph {
  align-self: center;
  width: 20px;
  height: 20px;
  opacity: 0.9;
}

.day-hi {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.day-lo {
  font-size: 13px;
  color: var(--sky-ink-soft);
}

.day-meta {
  grid-column: 1 / -1;
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-top: 2px;
  padding-top: 10px;
  border-top: 1px solid var(--sky-line);
  font-size: 12px;
  color: var(--sky-ink-soft);
}

.day-desc {
  color: var(--sky-ink);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.day-rain {
  margin-left: auto;
  flex: none;
  font-family: var(--cgx-font-mono);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* ---------------- 响应式 ---------------- */

@media (max-width: 720px) {
  .sky-body {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }

  .now-refresh {
    top: 0;
  }

  .now-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 780px) {
  /* 窄屏：三格改成三行，每行仍是「左边哪天 / 右边多少度 / 底下一行天况」 */
  .sky-days {
    grid-template-columns: minmax(0, 1fr);
  }

  .day-cell {
    column-gap: 12px;
    row-gap: 5px;
    padding: 13px 14px 14px;
  }

  .day-when {
    gap: 3px;
  }

  .day-name {
    font-size: 13px;
  }

  .day-date {
    font-size: 11px;
  }

  .day-glyph {
    width: 17px;
    height: 17px;
  }

  .day-hi {
    font-size: 19px;
  }

  .day-lo {
    font-size: 12px;
  }

  .day-meta {
    padding-top: 7px;
    font-size: 11.5px;
  }
}

/* 尊重「减少动效」偏好 */
@media (prefers-reduced-motion: reduce) {
  .drop,
  .flake,
  .fog-bank,
  .spark,
  .star,
  .now-temp.is-flash {
    animation: none;
  }

  .sky-orb,
  .sunbar-dot,
  .sunbar-fill,
  .sky-bg {
    transition: none;
  }
}
</style>

<script setup lang="ts">
/**
 * 首屏的天气条
 *
 * 大屏上一眼能看出「此刻那边什么天」：图标 + 温度 + 天气 + 城市。
 * 点城市弹出网格换城市，右侧按钮刷新。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { CgxIcon } from '../../src/index'
import CityPicker from './CityPicker.vue'
import WeatherGlyph from './WeatherGlyph.vue'
import { useWeather } from './use-weather'
import { skyState } from './weather'

const { city, displayCity, data, status, refreshing, setCity, reload } = useWeather()

const pickerOpen = ref(false)
const cityBtn = ref<HTMLElement | null>(null)

/* 判断该画太阳还是月亮，30 秒对一次表就够 */
const now = ref(new Date())
let clock: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  clock = setInterval(() => (now.value = new Date()), 30000)
})
onBeforeUnmount(() => {
  if (clock) clearInterval(clock)
})

const kind = computed(() => data.value?.now.kind ?? 'cloudy')
const isDay = computed(() => {
  const day = data.value?.days[0]
  return skyState(now.value, kind.value, day?.sunrise, day?.sunset).isDay
})

const tempText = computed(() => (data.value ? `${data.value.now.temp}°` : '--'))
const descText = computed(() => {
  if (data.value) return data.value.now.desc
  return status.value === 'error' ? '看不到天' : '正在看天…'
})
const subText = computed(() => {
  const w = data.value
  if (!w) return ''
  return `体感 ${w.now.feels}° · 湿度 ${w.now.humidity}%`
})

const cityText = computed(() => displayCity.value)

const onPick = (name: string) => {
  setCity(name)
}
</script>

<template>
  <div class="hero-wx">
    <div class="wx-main">
      <span class="wx-icon">
        <WeatherGlyph :kind="kind" :night="!isDay" :size="34" />
      </span>
      <div class="wx-read">
        <span class="wx-temp">{{ tempText }}</span>
        <span class="wx-desc">{{ descText }}</span>
        <span v-if="subText" class="wx-sub">{{ subText }}</span>
      </div>
    </div>

    <div class="wx-bar">
      <button
        ref="cityBtn"
        type="button"
        class="wx-city"
        title="换个城市看看"
        :aria-expanded="pickerOpen"
        @click="pickerOpen = !pickerOpen"
      >
        <CgxIcon name="location" :size="12" />
        <span class="wx-city-name">{{ cityText }}</span>
        <CgxIcon name="chevron-down" :size="12" />
      </button>

      <button
        type="button"
        class="wx-refresh"
        :class="{ 'is-busy': refreshing }"
        title="刷新天气"
        @click="reload"
      >
        <CgxIcon name="refresh" :size="12" />
      </button>
    </div>

    <CityPicker
      v-model:open="pickerOpen"
      :current="city"
      :anchor="cityBtn"
      @select="onPick"
    />
  </div>
</template>

<style scoped>
.hero-wx {
  position: absolute;
  top: clamp(18px, 2.6vw, 30px);
  right: clamp(18px, 3vw, 40px);
  z-index: 3;
  min-width: 178px;
  padding: 12px 14px 10px;
  border: 1px solid rgba(255, 246, 232, 0.18);
  border-radius: var(--cgx-radius-lg);
  /* 压得比之前实一点，里面的小字才站得住 */
  background: rgba(20, 16, 11, 0.64);
  backdrop-filter: blur(12px) saturate(0.85);
  color: #fdf6e8;
  box-shadow: 0 12px 34px -16px rgba(0, 0, 0, 0.6);
  animation: wx-in 0.9s var(--cgx-ease-out) 1.1s both;
}

@keyframes wx-in {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.wx-main {
  display: flex;
  align-items: center;
  gap: 10px;
}

.wx-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(255, 246, 232, 0.1);
  color: #ffe9bf;
}

.wx-read {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.wx-temp {
  font-family: var(--cgx-font-mono);
  font-size: 26px;
  font-weight: 600;
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
}

.wx-desc {
  font-size: 12.5px;
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}

/* 原来 0.68 透明度在深色照片上偏灰，提到 0.94 并加一点描边阴影 */
.wx-sub {
  font-size: 10.5px;
  opacity: 0.94;
  white-space: nowrap;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
}

.wx-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 9px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 246, 232, 0.16);
}

.wx-city {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  padding: 3px 7px;
  border: 1px solid transparent;
  border-radius: var(--cgx-radius-full);
  background: rgba(255, 246, 232, 0.08);
  color: inherit;
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition:
    background-color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.wx-city:hover {
  border-color: rgba(255, 246, 232, 0.3);
  background: rgba(255, 246, 232, 0.16);
}

.wx-city-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 108px;
}

.wx-refresh {
  display: grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 50%;
  background: transparent;
  color: rgba(255, 246, 232, 0.7);
  cursor: pointer;
  transition:
    color var(--cgx-duration-fast) var(--cgx-ease),
    border-color var(--cgx-duration-fast) var(--cgx-ease);
}

.wx-refresh:hover {
  color: #fdf6e8;
  border-color: rgba(255, 246, 232, 0.3);
}

.wx-refresh.is-busy :deep(svg) {
  animation: wx-spin 0.9s linear infinite;
}

@keyframes wx-spin {
  to {
    transform: rotate(360deg);
  }
}

/* 窄屏：改成普通流式块，免得和标题撞在一起 */
@media (max-width: 860px) {
  .hero-wx {
    position: static;
    align-self: flex-start;
    min-width: 0;
    margin-bottom: 18px;
    padding: 10px 12px 8px;
  }

  .wx-icon {
    width: 38px;
    height: 38px;
  }

  .wx-temp {
    font-size: 22px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-wx,
  .wx-refresh.is-busy :deep(svg) {
    animation: none;
  }
}
</style>

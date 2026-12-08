<script setup lang="ts">
/**
 * 天气图标
 *
 * 组件库内置的 CgxIcon 只有 56 个通用图标，没有云 / 雨 / 雪，
 * 所以这里用内联 SVG 画一套。stroke 用 currentColor，跟着外层文字色走。
 */
import { computed } from 'vue'
import type { WeatherKind } from './weather'

const props = withDefaults(
  defineProps<{
    kind?: WeatherKind | string
    /** 不传就用 CSS 里的尺寸（默认 1em），外层可以按断点自己调 */
    size?: number | string
    /** 夜间：晴天画月亮 */
    night?: boolean
  }>(),
  { kind: 'cloudy', night: false },
)

/** 只有显式传了 size 才写内联宽高，否则交给 CSS */
const sizeStyle = computed(() => {
  const v = props.size
  if (v == null) return undefined
  const css = typeof v === 'number' ? `${v}px` : v
  return { width: css, height: css }
})

const k = computed(() => String(props.kind))
</script>

<template>
  <svg
    class="wx-glyph"
    :style="sizeStyle"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <!-- 晴（昼） -->
    <g v-if="k === 'clear' && !night">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
    </g>

    <!-- 晴（夜） -->
    <path v-else-if="k === 'clear'" d="M20 14.6A8.6 8.6 0 0 1 9.4 4a8.6 8.6 0 1 0 10.6 10.6z" />

    <!-- 多云：小太阳 + 云 -->
    <g v-else-if="k === 'partly'">
      <circle cx="8.5" cy="8" r="2.8" />
      <path d="M8.5 3v1.5M3.6 8h1.5M4.9 4.4l1 1M12.1 4.4l-1 1" />
      <path d="M9.4 19.5h7.2a3.1 3.1 0 0 0 .3-6.2A4.5 4.5 0 0 0 8.6 13.6 3 3 0 0 0 9.4 19.5z" />
    </g>

    <!-- 阴 / 多云转阴 -->
    <g v-else-if="k === 'cloudy' || k === 'overcast'">
      <path d="M7 18h9.5a3.6 3.6 0 0 0 .4-7.2A5 5 0 0 0 7.2 12 3.3 3.3 0 0 0 7 18z" />
      <path v-if="k === 'overcast'" d="M4.4 15.2A2.7 2.7 0 0 1 6 10.4" opacity="0.55" />
    </g>

    <!-- 雨 -->
    <g v-else-if="k === 'rain' || k === 'shower'">
      <path d="M7 15h9.5a3.6 3.6 0 0 0 .4-7.2A5 5 0 0 0 7.2 9 3.3 3.3 0 0 0 7 15z" />
      <path d="M8.6 18l-1 2.2M12 18l-1 2.2M15.4 18l-1 2.2" />
    </g>

    <!-- 雷 -->
    <g v-else-if="k === 'thunder'">
      <path d="M7 15h9.5a3.6 3.6 0 0 0 .4-7.2A5 5 0 0 0 7.2 9 3.3 3.3 0 0 0 7 15z" />
      <path d="M13.2 15.4l-2.6 3.7h2.1l-.9 2.7 3.2-4.1h-2.1z" />
    </g>

    <!-- 雪 -->
    <g v-else-if="k === 'snow'">
      <path d="M7 15h9.5a3.6 3.6 0 0 0 .4-7.2A5 5 0 0 0 7.2 9 3.3 3.3 0 0 0 7 15z" />
      <circle cx="8.8" cy="18.6" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="20.4" r="1" fill="currentColor" stroke="none" />
      <circle cx="15.2" cy="18.6" r="1" fill="currentColor" stroke="none" />
    </g>

    <!-- 雾 -->
    <path v-else d="M5 9h14M4 13h16M6 17h12" />
  </svg>
</template>

<style scoped>
.wx-glyph {
  display: block;
  flex: none;
  /* 没传 size 时的默认尺寸，跟字号走 */
  width: 1em;
  height: 1em;
}
</style>

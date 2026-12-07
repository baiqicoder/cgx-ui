<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxSpin' })

const props = withDefaults(
  defineProps<{
    /** 是否加载中 */
    spinning?: boolean
    size?: 'sm' | 'md' | 'lg'
    /** 加载提示文字 */
    tip?: string
    /** 包裹内容：spinning 时在内容上加遮罩 */
    wrapper?: boolean
    /** 全屏加载 */
    fullscreen?: boolean
    /** 延迟显示（ms），避免闪一下 */
    delay?: number
    /** 自定义颜色 */
    color?: string
    /** 自定义指示器：ring / dots / pulse / bars */
    variant?: 'ring' | 'dots' | 'pulse' | 'bars'
  }>(),
  { spinning: true, size: 'md', wrapper: true, delay: 0, variant: 'ring' },
)

const { b, e, m, is, join, cssVars } = useNamespace('spin')

/** delay 到点后才真正显示，防止快速请求导致的闪烁 */
const visible = ref(props.spinning && props.delay === 0)
let timer: ReturnType<typeof setTimeout> | null = null

const sync = (on: boolean) => {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  if (!on) {
    visible.value = false
    return
  }
  if (props.delay > 0) {
    timer = setTimeout(() => {
      visible.value = true
      timer = null
    }, props.delay)
  } else {
    visible.value = true
  }
}

watch(() => props.spinning, sync, { immediate: true })
onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})

const classes = computed(() =>
  join(
    b(),
    m(props.size),
    m(props.variant),
    is('spinning', visible.value),
    is('fullscreen', props.fullscreen),
    is('wrapped', props.wrapper && !props.fullscreen),
  ),
)

const style = computed(() =>
  cssVars({
    color: props.color,
  }),
)

const dotCount = 3
</script>

<template>
  <div :class="classes" :style="style" :aria-busy="visible" role="status">
    <div v-if="visible" :class="e('indicator')">
      <span v-if="variant === 'ring'" :class="e('ring')" />
      <span v-else-if="variant === 'dots'" :class="e('dots')">
        <i v-for="i in dotCount" :key="i" :style="{ animationDelay: `${(i - 1) * 0.16}s` }" />
      </span>
      <span v-else-if="variant === 'bars'" :class="e('bars')">
        <i v-for="i in 5" :key="i" :style="{ animationDelay: `${(i - 1) * 0.1}s` }" />
      </span>
      <span v-else :class="e('pulse')" />

      <p v-if="tip" :class="e('tip')">{{ tip }}</p>
    </div>

    <template v-if="!fullscreen">
      <slot v-if="wrapper" />
    </template>
  </div>
</template>

<style>
.cgx-spin {
  --cgx-spin-size: 22px;
  --cgx-spin-color: var(--cgx-color-primary);
}

.cgx-spin--sm {
  --cgx-spin-size: 16px;
}
.cgx-spin--lg {
  --cgx-spin-size: 34px;
}

.cgx-spin.cgx-is-wrapped {
  position: relative;
}

.cgx-spin.cgx-is-wrapped.cgx-is-spinning > :not(.cgx-spin__indicator) {
  opacity: 0.45;
  filter: saturate(0.7);
  pointer-events: none;
  transition: opacity var(--cgx-duration) var(--cgx-ease);
}

.cgx-spin.cgx-is-wrapped.cgx-is-spinning::after {
  content: '';
  position: absolute;
  inset: 0;
  background: color-mix(in srgb, var(--cgx-color-surface) 40%, transparent);
  backdrop-filter: blur(0.5px);
  border-radius: inherit;
  pointer-events: none;
}

.cgx-spin__indicator {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--cgx-spin-color);
  pointer-events: none;
}

.cgx-spin:not(.cgx-is-wrapped):not(.cgx-is-fullscreen) .cgx-spin__indicator {
  position: static;
  padding: var(--cgx-space-4);
}

.cgx-spin.cgx-is-fullscreen {
  position: fixed;
  inset: 0;
  z-index: var(--cgx-z-message);
  background: color-mix(in srgb, var(--cgx-color-bg) 72%, transparent);
  backdrop-filter: blur(3px);
}

.cgx-spin.cgx-is-fullscreen .cgx-spin__indicator {
  position: fixed;
  inset: 0;
}

/* 环形 */
.cgx-spin__ring {
  width: var(--cgx-spin-size);
  height: var(--cgx-spin-size);
  border: 2px solid color-mix(in srgb, var(--cgx-spin-color) 22%, transparent);
  border-top-color: var(--cgx-spin-color);
  border-radius: 50%;
  animation: cgx-spin-rotate 0.72s linear infinite;
}

@keyframes cgx-spin-rotate {
  to {
    transform: rotate(360deg);
  }
}

/* 三点 */
.cgx-spin__dots {
  display: inline-flex;
  gap: 6px;
}

.cgx-spin__dots i {
  width: calc(var(--cgx-spin-size) * 0.28);
  height: calc(var(--cgx-spin-size) * 0.28);
  background: var(--cgx-spin-color);
  border-radius: 50%;
  animation: cgx-spin-bounce 1.1s var(--cgx-ease) infinite both;
}

@keyframes cgx-spin-bounce {
  0%,
  70%,
  100% {
    transform: scale(0.55);
    opacity: 0.4;
  }
  35% {
    transform: scale(1);
    opacity: 1;
  }
}

/* 脉冲 */
.cgx-spin__pulse {
  width: var(--cgx-spin-size);
  height: var(--cgx-spin-size);
  border-radius: 50%;
  background: var(--cgx-spin-color);
  animation: cgx-spin-pulse 1.4s var(--cgx-ease) infinite;
}

@keyframes cgx-spin-pulse {
  0% {
    transform: scale(0.6);
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--cgx-spin-color) 42%, transparent);
  }
  70% {
    transform: scale(1);
    box-shadow: 0 0 0 calc(var(--cgx-spin-size) * 0.6) transparent;
  }
  100% {
    transform: scale(0.6);
    box-shadow: 0 0 0 0 transparent;
  }
}

/* 声波柱 */
.cgx-spin__bars {
  display: inline-flex;
  align-items: flex-end;
  gap: 3px;
  height: var(--cgx-spin-size);
}

.cgx-spin__bars i {
  width: calc(var(--cgx-spin-size) * 0.16);
  height: 100%;
  background: var(--cgx-spin-color);
  border-radius: var(--cgx-radius-full);
  transform-origin: bottom;
  animation: cgx-spin-bar 1s var(--cgx-ease) infinite both;
}

@keyframes cgx-spin-bar {
  0%,
  100% {
    transform: scaleY(0.32);
  }
  50% {
    transform: scaleY(1);
  }
}

.cgx-spin__tip {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-sm);
  letter-spacing: 0.06em;
  color: var(--cgx-color-text-2);
}

@media (prefers-reduced-motion: reduce) {
  .cgx-spin__ring,
  .cgx-spin__dots i,
  .cgx-spin__pulse,
  .cgx-spin__bars i {
    animation-duration: 2.4s;
  }
}
</style>

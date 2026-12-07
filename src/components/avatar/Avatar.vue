<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit } from '../../utils'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxAvatar' })

const props = withDefaults(
  defineProps<{
    src?: string
    alt?: string
    /** 数字或 sm/md/lg */
    size?: number | string | 'sm' | 'md' | 'lg'
    shape?: 'circle' | 'square'
    /** 图片填充方式 */
    fit?: 'cover' | 'contain' | 'fill'
    /** 图片加载失败时显示的文字（默认取 alt 首字） */
    fallback?: string
    /** 图片懒加载 */
    lazy?: boolean
    /** 显示在线状态小圆点 */
    status?: 'online' | 'offline' | 'busy' | null
  }>(),
  { shape: 'circle', fit: 'cover', size: 'md', lazy: true },
)

const { b, m, is, join, cssVar } = useNamespace('avatar')

const PRESET: Record<string, number> = { sm: 28, md: 36, lg: 52 }
const failed = ref(false)

watch(
  () => props.src,
  () => {
    failed.value = false
  },
)

const px = computed(() => {
  const s = props.size
  if (typeof s === 'number') return s
  if (PRESET[s]) return PRESET[s]
  const n = parseInt(String(s), 10)
  return Number.isNaN(n) ? PRESET.md : n
})

const style = computed(() => ({
  width: addUnit(px.value),
  height: addUnit(px.value),
  [cssVar('size')]: addUnit(px.value),
}))

const initial = computed(() => {
  const text = props.fallback || props.alt || ''
  return text.trim().slice(0, 1).toUpperCase()
})

const showImage = computed(() => !!props.src && !failed.value)
</script>

<template>
  <span :class="join(b(), m(shape), is('image', showImage))" :style="style">
    <img
      v-if="showImage"
      :src="src"
      :alt="alt ?? ''"
      :loading="lazy ? 'lazy' : 'eager'"
      decoding="async"
      :style="{ objectFit: fit }"
      @error="failed = true"
    />
    <slot v-else name="fallback">
      <span v-if="initial" :class="b('text')">{{ initial }}</span>
      <CgxIcon v-else name="user" :size="px * 0.56" :stroke-width="1.4" />
    </slot>
    <span v-if="status" :class="join(b('status'), `${b('status')}--${status}`)" />
  </span>
</template>

<style>
.cgx-avatar {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  overflow: hidden;
  font-family: var(--cgx-font-display);
  font-size: calc(var(--cgx-avatar-size, 36px) * 0.42);
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface-2);
  border: 1px solid var(--cgx-color-border);
  user-select: none;
}

.cgx-avatar--circle {
  border-radius: 50%;
}

.cgx-avatar--square {
  border-radius: var(--cgx-radius-md);
}

.cgx-avatar img {
  width: 100%;
  height: 100%;
  display: block;
  /* 老照片味道：轻微去饱和 + 暖调，hover 时回魂 */
  filter: saturate(0.92) sepia(0.08);
  transition: filter var(--cgx-duration-slow) var(--cgx-ease),
    transform var(--cgx-duration-slow) var(--cgx-ease);
}

.cgx-avatar.cgx-is-image:hover img {
  filter: none;
  transform: scale(1.04);
}

.cgx-avatar__text {
  line-height: 1;
  letter-spacing: 0.02em;
}

.cgx-avatar__status {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 26%;
  height: 26%;
  min-width: 8px;
  min-height: 8px;
  border-radius: 50%;
  box-shadow: 0 0 0 2px var(--cgx-color-surface);
}

.cgx-avatar__status--online {
  background: var(--cgx-color-success);
}
.cgx-avatar__status--offline {
  background: var(--cgx-color-text-3);
}
.cgx-avatar__status--busy {
  background: var(--cgx-color-warning);
}
</style>

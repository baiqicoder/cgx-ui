<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit, range } from '../../utils'

defineOptions({ name: 'CgxSkeleton' })

const props = withDefaults(
  defineProps<{
    loading?: boolean
    /** 行数 */
    rows?: number
    /** 是否显示头像占位 */
    avatar?: boolean
    avatarSize?: number | string
    /** 是否显示标题占位 */
    title?: boolean
    titleWidth?: number | string
    /** 是否显示最后一行的短宽度 */
    animated?: boolean
    /** 每行宽度，传数组可自定义；数字按百分比 */
    widths?: Array<number | string>
    /** 行高 */
    rowHeight?: number
    /** 行间距 */
    rowGap?: number
    /** 显示实际内容（不 loading 时） */
    rounded?: boolean
  }>(),
  { loading: true, rows: 3, avatar: false, avatarSize: 44, title: true, animated: true, rowHeight: 14, rowGap: 12 },
)

const { b, e, is, join } = useNamespace('skeleton')

const widthOf = (v: number | string | undefined, fallback: string) => {
  if (v === undefined) return fallback
  return typeof v === 'number' ? `${v}%` : v
}

const rowList = computed(() =>
  range(1, props.rows).map((_, i) => {
    const custom = props.widths?.[i]
    if (custom !== undefined) return widthOf(custom, '100%')
    return i === props.rows - 1 && props.rows > 1 ? '62%' : '100%'
  }),
)

const avatarStyle = computed(() => ({
  width: addUnit(props.avatarSize),
  height: addUnit(props.avatarSize),
}))

const bodyStyle = computed(() => ({ gap: `${props.rowGap}px` }))
const rowStyle = computed(() => ({ height: `${props.rowHeight}px` }))
</script>

<template>
  <div v-if="loading" :class="join(b(), is('animated', animated))" aria-busy="true" aria-live="polite">
    <div v-if="avatar" :class="e('avatar')" :style="avatarStyle" />
    <div :class="e('body')" :style="bodyStyle">
      <div
        v-if="title"
        :class="e('title')"
        :style="{ ...rowStyle, width: widthOf(titleWidth, '38%') }"
      />
      <div
        v-for="(w, i) in rowList"
        :key="i"
        :class="e('row')"
        :style="{ ...rowStyle, width: w }"
      />
    </div>
  </div>
  <div v-else :class="join(b(), is('content', true), is('rounded', rounded))">
    <slot />
  </div>
</template>

<style>
.cgx-skeleton {
  --cgx-skeleton-bg: var(--cgx-color-surface-2);
  --cgx-skeleton-shine: color-mix(in srgb, var(--cgx-color-surface) 70%, transparent);

  display: flex;
  gap: var(--cgx-space-3);
  width: 100%;
}

.cgx-skeleton__avatar {
  flex: none;
  background: var(--cgx-skeleton-bg);
  border-radius: 50%;
}

.cgx-skeleton__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.cgx-skeleton__title,
.cgx-skeleton__row {
  background: var(--cgx-skeleton-bg);
  border-radius: var(--cgx-radius-sm);
}

.cgx-skeleton__title {
  height: 18px !important;
  margin-bottom: 4px;
}

.cgx-skeleton.cgx-is-animated .cgx-skeleton__avatar,
.cgx-skeleton.cgx-is-animated .cgx-skeleton__title,
.cgx-skeleton.cgx-is-animated .cgx-skeleton__row {
  background-image: linear-gradient(
    100deg,
    transparent 20%,
    var(--cgx-skeleton-shine) 42%,
    var(--cgx-skeleton-shine) 52%,
    transparent 74%
  );
  background-size: 220% 100%;
  background-repeat: no-repeat;
  animation: cgx-skeleton-shine 1.5s var(--cgx-ease) infinite;
}

@keyframes cgx-skeleton-shine {
  0% {
    background-position: 130% 0;
  }
  100% {
    background-position: -30% 0;
  }
}

.cgx-skeleton.cgx-is-rounded {
  border-radius: var(--cgx-radius-md);
  overflow: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .cgx-skeleton.cgx-is-animated .cgx-skeleton__avatar,
  .cgx-skeleton.cgx-is-animated .cgx-skeleton__title,
  .cgx-skeleton.cgx-is-animated .cgx-skeleton__row {
    animation: none;
  }
}
</style>

<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { useLocale } from '../../composables/use-locale'
import { addUnit } from '../../utils'
import CgxIcon from '../icon/Icon.vue'

defineOptions({ name: 'CgxMarquee' })

const props = withDefaults(
  defineProps<{
    /** 单条文本；和 items 二选一 */
    text?: string
    /** 多条滚动公告 */
    items?: string[]
    direction?: 'left' | 'up'
    /** 滚完一轮的秒数 */
    duration?: number
    pauseOnHover?: boolean
    closable?: boolean
    bordered?: boolean
    /** 左侧图标 */
    icon?: string
    size?: 'sm' | 'md'
    /** 垂直滚动时的可视高度 */
    height?: number | string
  }>(),
  {
    items: () => [],
    direction: 'left',
    duration: 16,
    pauseOnHover: true,
    bordered: true,
    size: 'md',
  },
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'item-click', item: string, index: number): void
}>()

const { b, e, m, is, join } = useNamespace('marquee')
const { locale } = useLocale()

/** 合并 text / items，最终统一按列表处理 */
const list = computed<string[]>(() => {
  const fromItems = props.items.filter((i) => !!i)
  if (fromItems.length) return fromItems
  return props.text ? [props.text] : []
})

const classes = computed(() =>
  join(
    b(),
    m(props.direction),
    m(props.size),
    is('bordered', props.bordered),
    is('pause-hover', props.pauseOnHover),
  ),
)

const style = computed(() => ({
  '--cgx-marquee-duration': `${props.duration}s`,
  '--cgx-marquee-height': props.direction === 'up' ? addUnit(props.height ?? 40) : undefined,
}))
</script>

<template>
  <div :class="classes" :style="style">
    <CgxIcon v-if="icon" :name="icon" :size="15" :class="e('icon')" />

    <div :class="e('viewport')">
      <div :class="e('track')">
        <!-- 渲染两遍，配合 translate(-50%) 实现无缝循环 -->
        <template v-for="copy in 2" :key="copy">
          <span
            v-for="(item, index) in list"
            :key="`${copy}-${index}`"
            :class="e('item')"
            @click="emit('item-click', item, index)"
          >
            {{ item }}
          </span>
        </template>
      </div>
    </div>

    <button
      v-if="closable"
      type="button"
      :class="e('close')"
      :aria-label="locale.close"
      @click="emit('close')"
    >
      <CgxIcon name="close" :size="11" :stroke-width="2.4" />
    </button>
  </div>
</template>

<style>
.cgx-marquee {
  display: flex;
  align-items: center;
  gap: var(--cgx-space-3);
  width: 100%;
  padding: 8px 14px;
  font-family: var(--cgx-font-body);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-2);
  background: var(--cgx-color-surface-2);
  border-radius: var(--cgx-radius-md);
  overflow: hidden;
}

.cgx-marquee.cgx-is-bordered {
  border: 1px solid var(--cgx-color-border);
}

.cgx-marquee--sm {
  padding: 5px 10px;
  font-size: var(--cgx-font-size-xs);
}

.cgx-marquee__icon {
  flex: none;
  color: var(--cgx-color-primary);
}

.cgx-marquee__viewport {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

/* 水平滚动 */
.cgx-marquee__track {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  animation: cgx-marquee-left var(--cgx-marquee-duration, 16s) linear infinite;
  will-change: transform;
}

.cgx-marquee__item {
  flex: none;
  padding-right: 48px;
  cursor: default;
}

.cgx-marquee__item:hover {
  color: var(--cgx-color-primary);
}

/* 垂直滚动 */
.cgx-marquee--up {
  align-items: stretch;
}

.cgx-marquee--up .cgx-marquee__viewport {
  height: var(--cgx-marquee-height, 40px);
}

.cgx-marquee--up .cgx-marquee__track {
  display: flex;
  flex-direction: column;
  animation-name: cgx-marquee-up;
  animation-timing-function: linear;
}

.cgx-marquee--up .cgx-marquee__item {
  padding-right: 0;
  padding-bottom: 10px;
  white-space: normal;
}

.cgx-marquee.cgx-is-pause-hover:hover .cgx-marquee__track {
  animation-play-state: paused;
}

.cgx-marquee__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 18px;
  height: 18px;
  padding: 0;
  color: var(--cgx-color-text-3);
  background: transparent;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
}

.cgx-marquee__close:hover {
  color: var(--cgx-color-danger);
  background: var(--cgx-color-danger-soft);
}

@keyframes cgx-marquee-left {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@keyframes cgx-marquee-up {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cgx-marquee__track {
    animation: none;
  }
  /* 动效关掉时退化成横向滚动条，内容仍然可达 */
  .cgx-marquee__viewport {
    overflow-x: auto;
  }
}
</style>

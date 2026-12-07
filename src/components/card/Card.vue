<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { useNamespace } from '../../composables/use-namespace'
import { addUnit } from '../../utils'

defineOptions({ name: 'CgxCard' })

const props = withDefaults(
  defineProps<{
    title?: string
    subtitle?: string
    /** 阴影：从不 / 悬浮时 / 始终 */
    shadow?: 'never' | 'hover' | 'always'
    bordered?: boolean
    hoverable?: boolean
    /** 内边距，数字按 px */
    padding?: number | string
    /** 是否给卡片加纸颗粒质感 */
    grain?: boolean
    /** 内容区是否可滚动，需要配合 height */
    scrollable?: boolean
    height?: number | string
  }>(),
  { shadow: 'hover', bordered: true, padding: 20 },
)

const { b, e, m, is, join } = useNamespace('card')
const slots = useSlots()

const classes = computed(() =>
  join(
    b(),
    m(props.shadow),
    is('bordered', props.bordered),
    is('hoverable', props.hoverable),
    is('grain', props.grain),
    is('scrollable', props.scrollable),
  ),
)

const style = computed(() => ({
  '--cgx-card-padding': addUnit(props.padding),
  height: addUnit(props.height),
}))

const hasHeader = computed(() => !!(props.title || props.subtitle || slots.header || slots.extra))
const hasFooter = computed(() => !!slots.footer)
</script>

<template>
  <section :class="classes" :style="style">
    <header v-if="hasHeader" :class="e('header')">
      <div :class="e('heading')">
        <slot name="header">
          <h3 v-if="title" :class="e('title')">{{ title }}</h3>
          <p v-if="subtitle" :class="e('subtitle')">{{ subtitle }}</p>
        </slot>
      </div>
      <div v-if="$slots.extra" :class="e('extra')">
        <slot name="extra" />
      </div>
    </header>

    <div v-if="$slots.cover" :class="e('cover')">
      <slot name="cover" />
    </div>

    <div :class="join(e('body'), is('scrollable', scrollable) && 'cgx-scroll')">
      <slot />
    </div>

    <footer v-if="hasFooter" :class="e('footer')">
      <slot name="footer" />
    </footer>
  </section>
</template>

<style>
.cgx-card {
  --cgx-card-padding: 20px;

  position: relative;
  display: flex;
  flex-direction: column;
  background: var(--cgx-color-surface);
  border: 1px solid transparent;
  border-radius: var(--cgx-radius-lg);
  overflow: hidden;
  transition: box-shadow var(--cgx-duration) var(--cgx-ease),
    transform var(--cgx-duration) var(--cgx-ease),
    border-color var(--cgx-duration) var(--cgx-ease);
}

.cgx-card.cgx-is-bordered {
  border-color: var(--cgx-color-border);
}

.cgx-card--hover {
  box-shadow: var(--cgx-shadow-xs);
}

.cgx-card--hover:hover {
  box-shadow: var(--cgx-shadow-md);
  border-color: var(--cgx-color-border-strong);
}

.cgx-card--always {
  box-shadow: var(--cgx-shadow-md);
}

.cgx-card--never {
  box-shadow: none;
}

.cgx-card.cgx-is-hoverable {
  cursor: pointer;
}

.cgx-card.cgx-is-hoverable:hover {
  transform: translateY(-2px);
}

.cgx-card.cgx-is-grain {
  position: relative;
  isolation: isolate;
}

.cgx-card.cgx-is-grain::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: var(--cgx-grain-opacity);
  mix-blend-mode: var(--cgx-grain-blend);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E");
}

.cgx-card > * {
  position: relative;
  z-index: 1;
}

.cgx-card__header {
  display: flex;
  align-items: flex-start;
  gap: var(--cgx-space-3);
  padding: var(--cgx-card-padding) var(--cgx-card-padding) 0;
}

.cgx-card__heading {
  flex: 1;
  min-width: 0;
}

.cgx-card__title {
  margin: 0;
  font-family: var(--cgx-font-display);
  font-size: var(--cgx-font-size-lg);
  font-weight: 600;
  line-height: 1.4;
  color: var(--cgx-color-text);
  letter-spacing: 0.02em;
}

.cgx-card__subtitle {
  margin: 4px 0 0;
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
}

.cgx-card__extra {
  flex: none;
  display: flex;
  align-items: center;
  gap: var(--cgx-space-2);
}

.cgx-card__cover {
  overflow: hidden;
}

.cgx-card__cover img {
  display: block;
  width: 100%;
}

.cgx-card__body {
  flex: 1;
  min-height: 0;
  padding: var(--cgx-card-padding);
  font-size: var(--cgx-font-size-md);
  color: var(--cgx-color-text-2);
  line-height: var(--cgx-line-height);
}

.cgx-card__body.cgx-is-scrollable {
  overflow-y: auto;
}

.cgx-card__footer {
  padding: 0 var(--cgx-card-padding) var(--cgx-card-padding);
  font-size: var(--cgx-font-size-sm);
  color: var(--cgx-color-text-3);
}
</style>
